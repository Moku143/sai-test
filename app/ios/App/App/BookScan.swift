import UIKit
import VisionKit
import Vision
import AVFoundation
import Capacitor

// The cover scanner: Apple's own document camera (VisionKit). It finds the rectangle, straightens it and hands back flat
// pictures. The pictures go straight to the page as JPEG and are not written anywhere else. It also reads the text of a
// page photo (Vision) for collecting sentences.
@objc(BookScanPlugin)
public class BookScanPlugin: CAPPlugin, CAPBridgedPlugin, VNDocumentCameraViewControllerDelegate {
    public let identifier = "BookScanPlugin"
    public let jsName = "BookScan"
    public let pluginMethods: [CAPPluginMethod] = [
        CAPPluginMethod(name: "available", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "scan", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "bar", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "text", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "live", returnType: CAPPluginReturnPromise)
    ]
    private var pending: CAPPluginCall?
    private var maxPages = 2

    @objc func available(_ call: CAPPluginCall) {
        DispatchQueue.main.async {
            call.resolve(["value": VNDocumentCameraViewController.isSupported])
        }
    }

    // The clock and battery at the top: dark on a light page, light otherwise (the page decides, src/v74.js).
    @objc func bar(_ call: CAPPluginCall) {
        let dark = call.getBool("dark") ?? false
        DispatchQueue.main.async {
            if let host = self.bridge?.viewController as? CAPBridgeViewController {
                host.statusBarStyle = dark ? .darkContent : .lightContent
                host.setNeedsStatusBarAppearanceUpdate()
            }
            call.resolve()
        }
    }

    // Reads the printed lines in a photo of a page (Apple's Vision, on the phone). Each line comes back with its place in
    // the picture (0…1, measured from the top left). The picture is not written anywhere.
    @objc func text(_ call: CAPPluginCall) {
        guard let raw = call.getString("image") else { call.reject("no image"); return }
        let wanted = (call.getArray("langs") ?? []).compactMap { $0 as? String }
        DispatchQueue.global(qos: .userInitiated).async {
            let encoded = raw.components(separatedBy: ",").last ?? raw
            guard let data = Data(base64Encoded: encoded, options: .ignoreUnknownCharacters),
                  let picture = UIImage(data: data) else { call.reject("bad image"); return }
            do {
                let lines = try BookScanPlugin.readLines(picture, wanted: wanted)
                call.resolve(["lines": lines])
            } catch {
                call.reject(error.localizedDescription)
            }
        }
    }

    private static func readLines(_ picture: UIImage, wanted: [String]) throws -> [[String: Any]] {
        guard let image = shrink(picture, longest: 2400).cgImage else { return [] }
        let request = VNRecognizeTextRequest()
        request.recognitionLevel = .accurate
        request.usesLanguageCorrection = true
        if #available(iOS 16.0, *) {
            request.revision = VNRecognizeTextRequestRevision3
        }
        let known = (try? request.supportedRecognitionLanguages()) ?? []
        let langs = wanted.filter { known.contains($0) }
        if !langs.isEmpty { request.recognitionLanguages = langs }
        try VNImageRequestHandler(cgImage: image, options: [:]).perform([request])
        var lines: [[String: Any]] = []
        for found in request.results ?? [] {
            guard let best = found.topCandidates(1).first else { continue }
            let box = found.boundingBox
            lines.append(["t": best.string, "x": Double(box.minX), "y": Double(1 - box.maxY), "w": Double(box.width), "h": Double(box.height)])
        }
        return lines
    }

    // The live way: the camera shows the page and marks the text it sees; a tap freezes the picture, and on it the reader
    // drags over the words they want (Apple's Live Text). The chosen words come back, with the lines of the whole page so
    // the page number can be found. Nothing is written anywhere.
    @objc func live(_ call: CAPPluginCall) {
        let wanted = (call.getArray("langs") ?? []).compactMap { $0 as? String }
        let start: () -> Void = {
            DispatchQueue.main.async {
                if #available(iOS 17.0, *) {
                    guard DataScannerViewController.isSupported, DataScannerViewController.isAvailable else { call.reject("unsupported"); return }
                    guard let host = self.bridge?.viewController, host.presentedViewController == nil else { call.reject("busy"); return }
                    let page = PageTextController(langs: wanted)
                    page.modalPresentationStyle = .fullScreen
                    page.onDone = { [weak host] text, photo in
                        host?.dismiss(animated: true)
                        guard let text = text, !text.isEmpty else { call.resolve(["cancelled": true]); return }
                        DispatchQueue.global(qos: .userInitiated).async {
                            var lines: [[String: Any]] = []
                            if let photo = photo { lines = (try? BookScanPlugin.readLines(photo, wanted: wanted)) ?? [] }
                            call.resolve(["cancelled": false, "text": text, "lines": lines])
                        }
                    }
                    host.present(page, animated: true)
                } else {
                    call.reject("unsupported")
                }
            }
        }
        switch AVCaptureDevice.authorizationStatus(for: .video) {
        case .authorized:
            start()
        case .notDetermined:
            AVCaptureDevice.requestAccess(for: .video) { allowed in
                if allowed { start() } else { call.reject("camera") }
            }
        default:
            call.reject("camera")
        }
    }

    @objc func scan(_ call: CAPPluginCall) {
        let pages = call.getInt("maxPages") ?? 2
        DispatchQueue.main.async {
            guard VNDocumentCameraViewController.isSupported else { call.reject("unsupported"); return }
            guard self.pending == nil, let host = self.bridge?.viewController else { call.reject("busy"); return }
            self.pending = call
            self.maxPages = max(1, min(4, pages))
            let camera = VNDocumentCameraViewController()
            camera.delegate = self
            camera.modalPresentationStyle = .fullScreen
            host.present(camera, animated: true)
        }
    }

    public func documentCameraViewController(_ controller: VNDocumentCameraViewController, didFinishWith scan: VNDocumentCameraScan) {
        let call = pending
        pending = nil
        let count = min(scan.pageCount, maxPages)
        controller.dismiss(animated: true)
        DispatchQueue.global(qos: .userInitiated).async {
            var pages: [String] = []
            for index in 0..<count {
                autoreleasepool {
                    if let data = Self.shrink(scan.imageOfPage(at: index), longest: 1600).jpegData(compressionQuality: 0.88) {
                        pages.append("data:image/jpeg;base64," + data.base64EncodedString())
                    }
                }
            }
            call?.resolve(["pages": pages, "cancelled": false])
        }
    }

    public func documentCameraViewControllerDidCancel(_ controller: VNDocumentCameraViewController) {
        let call = pending
        pending = nil
        controller.dismiss(animated: true)
        call?.resolve(["pages": [String](), "cancelled": true])
    }

    public func documentCameraViewController(_ controller: VNDocumentCameraViewController, didFailWithError error: Error) {
        let call = pending
        pending = nil
        controller.dismiss(animated: true)
        call?.reject(error.localizedDescription)
    }

    private static func shrink(_ image: UIImage, longest: CGFloat) -> UIImage {
        let ratio = min(1, longest / max(image.size.width, image.size.height, 1))
        let size = CGSize(width: max(1, (image.size.width * ratio).rounded()), height: max(1, (image.size.height * ratio).rounded()))
        let format = UIGraphicsImageRendererFormat()
        format.scale = 1
        format.opaque = true
        return UIGraphicsImageRenderer(size: size, format: format).image { _ in image.draw(in: CGRect(origin: .zero, size: size)) }
    }
}

// The page camera for collecting sentences. Live: the camera marks the text it sees. Frozen: the picture stands still and
// the words on it can be selected by dragging, the way text is selected anywhere on the phone.
@available(iOS 17.0, *)
final class PageTextController: UIViewController {
    var onDone: ((String?, UIImage?) -> Void)?
    private let langs: [String]
    private var scanner: DataScannerViewController?
    private let picture = UIImageView()
    private let liveText = ImageAnalysisInteraction()
    private let analyzer = ImageAnalyzer()
    private let bar = UIView()
    private let hint = UILabel()
    private let shutter = UIButton(type: .custom)
    private let again = UIButton(type: .system)
    private let take = UIButton(type: .system)
    private var frozen: UIImage?
    private var watch: Timer?
    private var finished = false
    private let liveHint = "책 페이지를 비추고 아래 단추를 누르세요"

    init(langs: [String]) {
        self.langs = langs
        super.init(nibName: nil, bundle: nil)
    }

    required init?(coder: NSCoder) {
        fatalError("init(coder:) is not used")
    }

    override var supportedInterfaceOrientations: UIInterfaceOrientationMask { .portrait }
    override var preferredStatusBarStyle: UIStatusBarStyle { .lightContent }

    override func viewDidLoad() {
        super.viewDidLoad()
        view.backgroundColor = .black

        let readable = DataScannerViewController.supportedTextRecognitionLanguages
        let spoken = langs.filter { readable.contains($0) }
        let camera = DataScannerViewController(
            recognizedDataTypes: [.text(languages: spoken)],
            qualityLevel: .accurate,
            recognizesMultipleItems: true,
            isHighFrameRateTrackingEnabled: false,
            isPinchToZoomEnabled: true,
            isGuidanceEnabled: false,
            isHighlightingEnabled: true)
        addChild(camera)
        camera.view.frame = view.bounds
        camera.view.autoresizingMask = [.flexibleWidth, .flexibleHeight]
        view.addSubview(camera.view)
        camera.didMove(toParent: self)
        scanner = camera

        picture.contentMode = .scaleAspectFit
        picture.isUserInteractionEnabled = true
        picture.isHidden = true
        picture.addInteraction(liveText)
        picture.translatesAutoresizingMaskIntoConstraints = false
        view.addSubview(picture)

        bar.backgroundColor = UIColor(white: 0, alpha: 0.72)
        bar.translatesAutoresizingMaskIntoConstraints = false
        view.addSubview(bar)

        hint.text = liveHint
        hint.textColor = .white
        hint.font = .systemFont(ofSize: 15)
        hint.textAlignment = .center
        hint.numberOfLines = 2
        hint.translatesAutoresizingMaskIntoConstraints = false
        bar.addSubview(hint)

        shutter.backgroundColor = .white
        shutter.layer.cornerRadius = 34
        shutter.layer.borderWidth = 4
        shutter.layer.borderColor = UIColor(white: 0, alpha: 0.35).cgColor
        shutter.accessibilityLabel = "멈추고 글자 고르기"
        shutter.addTarget(self, action: #selector(holdStill), for: .touchUpInside)
        shutter.translatesAutoresizingMaskIntoConstraints = false
        bar.addSubview(shutter)

        var back = UIButton.Configuration.filled()
        back.title = "다시 비추기"
        back.cornerStyle = .capsule
        back.baseBackgroundColor = UIColor(white: 0.2, alpha: 1)
        back.baseForegroundColor = .white
        back.contentInsets = NSDirectionalEdgeInsets(top: 14, leading: 20, bottom: 14, trailing: 20)
        again.configuration = back
        again.isHidden = true
        again.addTarget(self, action: #selector(showCamera), for: .touchUpInside)
        again.translatesAutoresizingMaskIntoConstraints = false
        bar.addSubview(again)

        var keep = UIButton.Configuration.filled()
        keep.title = "고른 부분 담기"
        keep.cornerStyle = .capsule
        keep.baseBackgroundColor = .white
        keep.baseForegroundColor = .black
        keep.contentInsets = NSDirectionalEdgeInsets(top: 14, leading: 22, bottom: 14, trailing: 22)
        take.configuration = keep
        take.isHidden = true
        take.isEnabled = false
        take.addTarget(self, action: #selector(takeWords), for: .touchUpInside)
        take.translatesAutoresizingMaskIntoConstraints = false
        bar.addSubview(take)

        let close = UIButton(type: .system)
        close.setImage(UIImage(systemName: "xmark", withConfiguration: UIImage.SymbolConfiguration(pointSize: 16, weight: .semibold)), for: .normal)
        close.tintColor = .white
        close.backgroundColor = UIColor(white: 0.1, alpha: 0.7)
        close.layer.cornerRadius = 22
        close.accessibilityLabel = "닫기"
        close.addTarget(self, action: #selector(leave), for: .touchUpInside)
        close.translatesAutoresizingMaskIntoConstraints = false
        view.addSubview(close)

        let safe = view.safeAreaLayoutGuide
        NSLayoutConstraint.activate([
            close.leadingAnchor.constraint(equalTo: safe.leadingAnchor, constant: 16),
            close.topAnchor.constraint(equalTo: safe.topAnchor, constant: 10),
            close.widthAnchor.constraint(equalToConstant: 44),
            close.heightAnchor.constraint(equalToConstant: 44),

            bar.leadingAnchor.constraint(equalTo: view.leadingAnchor),
            bar.trailingAnchor.constraint(equalTo: view.trailingAnchor),
            bar.bottomAnchor.constraint(equalTo: view.bottomAnchor),

            hint.topAnchor.constraint(equalTo: bar.topAnchor, constant: 14),
            hint.leadingAnchor.constraint(equalTo: bar.leadingAnchor, constant: 20),
            hint.trailingAnchor.constraint(equalTo: bar.trailingAnchor, constant: -20),

            shutter.topAnchor.constraint(equalTo: hint.bottomAnchor, constant: 14),
            shutter.centerXAnchor.constraint(equalTo: bar.centerXAnchor),
            shutter.widthAnchor.constraint(equalToConstant: 68),
            shutter.heightAnchor.constraint(equalToConstant: 68),
            shutter.bottomAnchor.constraint(equalTo: safe.bottomAnchor, constant: -14),

            again.leadingAnchor.constraint(equalTo: bar.leadingAnchor, constant: 20),
            again.centerYAnchor.constraint(equalTo: shutter.centerYAnchor),
            take.trailingAnchor.constraint(equalTo: bar.trailingAnchor, constant: -20),
            take.centerYAnchor.constraint(equalTo: shutter.centerYAnchor),

            picture.leadingAnchor.constraint(equalTo: view.leadingAnchor),
            picture.trailingAnchor.constraint(equalTo: view.trailingAnchor),
            picture.topAnchor.constraint(equalTo: close.bottomAnchor, constant: 8),
            picture.bottomAnchor.constraint(equalTo: bar.topAnchor)
        ])
    }

    override func viewDidAppear(_ animated: Bool) {
        super.viewDidAppear(animated)
        if frozen == nil { try? scanner?.startScanning() }
        watch?.invalidate()
        watch = Timer.scheduledTimer(withTimeInterval: 0.25, repeats: true) { [weak self] _ in
            Task { @MainActor in self?.refresh() }
        }
    }

    override func viewDidDisappear(_ animated: Bool) {
        super.viewDidDisappear(animated)
        watch?.invalidate()
        watch = nil
        scanner?.stopScanning()
    }

    private func refresh() {
        guard frozen != nil else { return }
        take.isEnabled = liveText.hasActiveTextSelection
    }

    private func finish(_ text: String?) {
        guard !finished else { return }
        finished = true
        watch?.invalidate()
        scanner?.stopScanning()
        onDone?(text, frozen)
    }

    @objc private func leave() {
        finish(nil)
    }

    @objc private func holdStill() {
        guard let camera = scanner, frozen == nil else { return }
        shutter.isEnabled = false
        Task { @MainActor in
            do {
                let photo = try await camera.capturePhoto()
                camera.stopScanning()
                self.show(photo)
            } catch {
                self.shutter.isEnabled = true
                self.hint.text = "멈추지 못했어요. 한 번 더 눌러 주세요"
            }
        }
    }

    private func show(_ photo: UIImage) {
        frozen = photo
        picture.image = photo
        picture.isHidden = false
        scanner?.view.isHidden = true
        shutter.isHidden = true
        again.isHidden = false
        take.isHidden = false
        take.isEnabled = false
        hint.text = "글자를 읽는 중이에요…"
        Task { @MainActor in
            var setup = ImageAnalyzer.Configuration([.text])
            let readable = ImageAnalyzer.supportedTextRecognitionLanguages
            let spoken = self.langs.filter { readable.contains($0) }
            if !spoken.isEmpty { setup.locales = spoken }
            do {
                let found = try await self.analyzer.analyze(photo, configuration: setup)
                guard self.frozen === photo else { return }
                self.liveText.analysis = found
                self.liveText.preferredInteractionTypes = .textSelection
                self.liveText.selectableItemsHighlighted = true
                self.hint.text = found.hasResults(for: .text) ? "가져올 문장을 손가락으로 끌어서 고르세요" : "글자를 찾지 못했어요. 다시 비춰 주세요"
            } catch {
                self.hint.text = "글자를 읽지 못했어요. 다시 비춰 주세요"
            }
        }
    }

    @objc private func showCamera() {
        frozen = nil
        liveText.analysis = nil
        liveText.preferredInteractionTypes = []
        picture.image = nil
        picture.isHidden = true
        scanner?.view.isHidden = false
        shutter.isHidden = false
        shutter.isEnabled = true
        again.isHidden = true
        take.isHidden = true
        hint.text = liveHint
        try? scanner?.startScanning()
    }

    @objc private func takeWords() {
        let words = liveText.selectedText.trimmingCharacters(in: .whitespacesAndNewlines)
        guard !words.isEmpty else { return }
        finish(words)
    }
}

class MainViewController: CAPBridgeViewController {
    override func capacitorDidLoad() {
        bridge?.registerPluginInstance(BookScanPlugin())
    }
}
