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
            // where each character sits across the line, when Vision can say (left and right edge, one pair per character)
            var places: [Double] = []
            let words = best.string
            var at = words.startIndex
            while at < words.endIndex {
                let next = words.index(after: at)
                guard let part = try? best.boundingBox(for: at..<next) else { places = []; break }
                places.append(Double(part.boundingBox.minX))
                places.append(Double(part.boundingBox.maxX))
                at = next
            }
            lines.append(["t": words, "x": Double(box.minX), "y": Double(1 - box.maxY), "w": Double(box.width), "h": Double(box.height), "c": places])
        }
        return lines
    }

    // The page camera: a plain, steady picture and one button. The still page goes back to the web page as a JPEG together
    // with its lines, read here; there the reader marks the words they want. Nothing is written anywhere.
    @objc func live(_ call: CAPPluginCall) {
        let wanted = (call.getArray("langs") ?? []).compactMap { $0 as? String }
        let start: () -> Void = {
            DispatchQueue.main.async {
                if #available(iOS 17.0, *) {
                    guard DataScannerViewController.isSupported, DataScannerViewController.isAvailable else { call.reject("unsupported"); return }
                    guard let host = self.bridge?.viewController, host.presentedViewController == nil else { call.reject("busy"); return }
                    let page = PageTextController()
                    page.modalPresentationStyle = .fullScreen
                    page.onDone = { [weak host] photo in
                        guard let photo = photo else {
                            host?.dismiss(animated: true)
                            call.resolve(["cancelled": true])
                            return
                        }
                        DispatchQueue.global(qos: .userInitiated).async {
                            let small = BookScanPlugin.shrink(photo, longest: 2400)
                            let lines = (try? BookScanPlugin.readLines(small, wanted: wanted)) ?? []
                            let jpeg = small.jpegData(compressionQuality: 0.88)?.base64EncodedString() ?? ""
                            DispatchQueue.main.async {
                                host?.dismiss(animated: true)
                                if jpeg.isEmpty {
                                    call.reject("no picture")
                                } else {
                                    call.resolve(["cancelled": false, "image": "data:image/jpeg;base64," + jpeg, "lines": lines])
                                }
                            }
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

// The page camera for collecting sentences: what the phone sees, with the text it recognises marked as if with a
// highlighter, and one button that takes the page. The system's own text marks are switched off (they shiver and blink
// with every small shake of the hand); the marks here ease toward each new place and fade in and out.
@available(iOS 17.0, *)
final class PageTextController: UIViewController {
    var onDone: ((UIImage?) -> Void)?
    private var scanner: DataScannerViewController?
    private let hint = UILabel()
    private let shutter = UIButton(type: .custom)
    private let waiting = UIActivityIndicatorView(style: .large)
    private var finished = false
    private var marks: [UUID: CAShapeLayer] = [:]
    private var corners: [UUID: [CGPoint]] = [:]

    override var supportedInterfaceOrientations: UIInterfaceOrientationMask { .portrait }
    override var preferredStatusBarStyle: UIStatusBarStyle { .lightContent }

    override func viewDidLoad() {
        super.viewDidLoad()
        view.backgroundColor = .black

        let camera = DataScannerViewController(
            recognizedDataTypes: [.text()],
            qualityLevel: .accurate,
            recognizesMultipleItems: true,
            isHighFrameRateTrackingEnabled: false,
            isPinchToZoomEnabled: true,
            isGuidanceEnabled: false,
            isHighlightingEnabled: false)
        camera.delegate = self
        addChild(camera)
        camera.view.frame = view.bounds
        camera.view.autoresizingMask = [.flexibleWidth, .flexibleHeight]
        view.addSubview(camera.view)
        camera.didMove(toParent: self)
        scanner = camera

        let bar = UIView()
        bar.backgroundColor = UIColor(white: 0, alpha: 0.72)
        bar.translatesAutoresizingMaskIntoConstraints = false
        view.addSubview(bar)

        hint.text = "글자가 노랗게 칠해지면 단추를 눌러 주세요"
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
        shutter.accessibilityLabel = "이 페이지 찍기"
        shutter.addTarget(self, action: #selector(holdStill), for: .touchUpInside)
        shutter.translatesAutoresizingMaskIntoConstraints = false
        bar.addSubview(shutter)

        waiting.color = .white
        waiting.hidesWhenStopped = true
        waiting.translatesAutoresizingMaskIntoConstraints = false
        bar.addSubview(waiting)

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

            waiting.centerXAnchor.constraint(equalTo: shutter.centerXAnchor),
            waiting.centerYAnchor.constraint(equalTo: shutter.centerYAnchor)
        ])
    }

    override func viewDidAppear(_ animated: Bool) {
        super.viewDidAppear(animated)
        if !finished { try? scanner?.startScanning() }
    }

    override func viewDidDisappear(_ animated: Bool) {
        super.viewDidDisappear(animated)
        scanner?.stopScanning()
    }

    private func finish(_ photo: UIImage?) {
        guard !finished else { return }
        finished = true
        onDone?(photo)
    }

    // one highlighter mark per piece of text the camera recognises
    fileprivate func mark(_ item: RecognizedItem, on camera: DataScannerViewController) {
        let bounds = item.bounds
        let target = [bounds.topLeft, bounds.topRight, bounds.bottomRight, bounds.bottomLeft]
        var quad = target
        if let before = corners[item.id], before.count == 4 {
            quad = []
            for index in 0..<4 {
                quad.append(CGPoint(x: before[index].x + (target[index].x - before[index].x) * 0.3,
                                    y: before[index].y + (target[index].y - before[index].y) * 0.3))
            }
        }
        corners[item.id] = quad
        let path = UIBezierPath()
        path.move(to: quad[0])
        path.addLine(to: quad[1])
        path.addLine(to: quad[2])
        path.addLine(to: quad[3])
        path.close()

        let layer: CAShapeLayer
        if let have = marks[item.id] {
            layer = have
        } else {
            layer = CAShapeLayer()
            layer.fillColor = UIColor(red: 1, green: 0.84, blue: 0.25, alpha: 0.42).cgColor
            layer.strokeColor = nil
            layer.opacity = 0
            camera.overlayContainerView.layer.addSublayer(layer)
            marks[item.id] = layer
        }
        CATransaction.begin()
        CATransaction.setDisableActions(true)
        layer.path = path.cgPath
        CATransaction.commit()
        if layer.opacity < 1 {
            CATransaction.begin()
            CATransaction.setAnimationDuration(0.2)
            layer.opacity = 1
            CATransaction.commit()
        }
    }

    fileprivate func unmark(_ id: UUID) {
        corners[id] = nil
        guard let layer = marks.removeValue(forKey: id) else { return }
        CATransaction.begin()
        CATransaction.setAnimationDuration(0.3)
        CATransaction.setCompletionBlock { layer.removeFromSuperlayer() }
        layer.opacity = 0
        CATransaction.commit()
    }

    @objc private func leave() {
        scanner?.stopScanning()
        finish(nil)
    }

    @objc private func holdStill() {
        guard let camera = scanner, !finished, shutter.isEnabled else { return }
        shutter.isEnabled = false
        Task { @MainActor in
            do {
                let photo = try await camera.capturePhoto()
                camera.stopScanning()
                self.shutter.isHidden = true
                self.waiting.startAnimating()
                self.hint.text = "글자를 읽는 중이에요…"
                self.finish(photo)
            } catch {
                self.shutter.isEnabled = true
                self.hint.text = "찍지 못했어요. 한 번 더 눌러 주세요"
            }
        }
    }
}

@available(iOS 17.0, *)
extension PageTextController: DataScannerViewControllerDelegate {
    func dataScanner(_ dataScanner: DataScannerViewController, didAdd addedItems: [RecognizedItem], allItems: [RecognizedItem]) {
        for item in addedItems { mark(item, on: dataScanner) }
    }

    func dataScanner(_ dataScanner: DataScannerViewController, didUpdate updatedItems: [RecognizedItem], allItems: [RecognizedItem]) {
        for item in updatedItems { mark(item, on: dataScanner) }
    }

    func dataScanner(_ dataScanner: DataScannerViewController, didRemove removedItems: [RecognizedItem], allItems: [RecognizedItem]) {
        for item in removedItems { unmark(item.id) }
    }
}

class MainViewController: CAPBridgeViewController {
    override func capacitorDidLoad() {
        bridge?.registerPluginInstance(BookScanPlugin())
    }
}
