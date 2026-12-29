import UIKit
import UIKit.UIGestureRecognizerSubclass
import VisionKit
import Vision
import AVFoundation
import WebKit
import CryptoKit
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
        CAPPluginMethod(name: "live", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "nav", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "glass", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "subject", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "mail", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "tap", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "drop", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "shop", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "cloud", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "icon", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "tongue", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "seal", returnType: CAPPluginReturnPromise)
    ]
    private var glassNav: AnyObject?
    private var glassBits: AnyObject?
    private var pending: CAPPluginCall?
    private var maxPages = 2

    @objc func available(_ call: CAPPluginCall) {
        DispatchQueue.main.async {
            call.resolve(["value": VNDocumentCameraViewController.isSupported])
        }
    }

    // A tick under the finger when something lands: a page on the book, a book on its shelf, a sheet put away.
    private var ticks: [String: UIImpactFeedbackGenerator] = [:]
    @objc func tap(_ call: CAPPluginCall) {
        let kind = call.getString("kind") ?? ""
        DispatchQueue.main.async {
            let style: UIImpactFeedbackGenerator.FeedbackStyle = kind == "shelf" ? .medium : (kind == "page" ? .soft : .light)
            let tick = self.ticks[kind] ?? UIImpactFeedbackGenerator(style: style)
            self.ticks[kind] = tick
            tick.impactOccurred(intensity: kind == "sheet" ? 0.5 : 0.75)
            tick.prepare()
            call.resolve()
        }
    }

    // Diaries sent to this phone that are waiting for their place on the shelf (DiaryMail, SceneDelegate.swift). With
    // `done` the page names one it has taken.
    @objc func mail(_ call: CAPPluginCall) {
        if let id = call.getString("done") {
            DiaryMail.done(id)
            call.resolve()
            return
        }
        call.resolve(["files": DiaryMail.waiting()])
    }

    // A diary straight to the phone beside this one, or from it (DiaryDrop.swift, src/v102.js).
    @objc func drop(_ call: CAPPluginCall) {
        let what = call.getString("op") ?? ""
        let text = call.getString("text") ?? ""
        let first = call.getBool("first") ?? false
        let title = call.getString("title") ?? ""
        let from = call.getString("from") ?? ""
        let face = call.getString("face") ?? ""
        DispatchQueue.main.async {
            let post = DiaryDrop.shared
            switch what {
            case "write": call.resolve(["ok": post.write(text, first: first)])
            case "send": call.resolve(["ok": post.send(title: title, from: from, face: face)])
            case "show": call.resolve(["web": post.showAgain()])
            case "stop": post.stopSending(); call.resolve()
            case "again": post.fetchAgain(); call.resolve()
            case "leave": post.stopFetching(); call.resolve()
            case "settings":
                if let url = URL(string: UIApplication.openSettingsURLString) { UIApplication.shared.open(url) }
                call.resolve()
            default: call.resolve(["native": true, "coming": post.state()])
            }
        }
    }

    // What can be bought for the diaries (Shop.swift, src/v109.js).
    @objc func shop(_ call: CAPPluginCall) {
        let what = call.getString("op") ?? "state"
        let name = call.getString("id") ?? ""
        Task { @MainActor in
            switch what {
            case "buy": call.resolve(await Shop.shared.buy(name))
            case "use": call.resolve(await Shop.shared.use())
            case "restore": call.resolve(await Shop.shared.restore())
            default: call.resolve(await Shop.shared.state())
            }
        }
    }

    // The copy in the reader's own iCloud (CloudBackup.swift, src/v114.js).
    @objc func cloud(_ call: CAPPluginCall) {
        let ask = CloudBackup.Ask(
            op: call.getString("op") ?? "",
            id: call.getString("id") ?? "",
            name: call.getString("name") ?? "",
            names: call.getArray("names", String.self) ?? [],
            text: call.getString("text"),
            data: call.getString("data"),
            more: call.getBool("more") ?? false,
            at: call.getInt("at") ?? 0,
            time: call.getDouble("time") ?? 0,
            books: call.getInt("nb") ?? 0,
            diaries: call.getInt("nd") ?? 0)
        CloudBackup.shared.answer(ask) { call.resolve($0) }
    }

    // The language chosen in the app (src/v110.js): the few words of the camera and of the share sheet follow it (Words.swift).
    @objc func tongue(_ call: CAPPluginCall) {
        let name = call.getString("name") ?? ""
        UserDefaults.standard.set(Words.langs.contains(name) ? name : nil, forKey: "rw.lang")
        call.resolve(["name": Words.now])
    }

    // Pages two people exchange are locked to their two phones with the encryption of the system (src/v70.js): this phone's P-256 key and the other's
    // make one key (ECDH, HKDF) for AES-GCM. The names of the diary and of the two are bound in (aad).
    @objc func seal(_ call: CAPPluginCall) {
        let op = call.getString("op") ?? ""
        func bytes(_ name: String) -> Data { Data(base64Encoded: call.getString(name) ?? "") ?? Data() }
        do {
            let mine = bytes("sk")
            if op == "key" {
                let key = mine.count == 32 ? try P256.KeyAgreement.PrivateKey(rawRepresentation: mine) : P256.KeyAgreement.PrivateKey()
                call.resolve(["sk": key.rawRepresentation.base64EncodedString(), "pub": key.publicKey.x963Representation.base64EncodedString()])
                return
            }
            let shared = try P256.KeyAgreement.PrivateKey(rawRepresentation: mine)
                .sharedSecretFromKeyAgreement(with: P256.KeyAgreement.PublicKey(x963Representation: bytes("their")))
            let key = shared.hkdfDerivedSymmetricKey(using: SHA256.self, salt: bytes("salt"), sharedInfo: bytes("info"), outputByteCount: 32)
            let data = bytes("data"), mark = bytes("aad")
            if op == "seal" {
                let box = try AES.GCM.seal(data, using: key, authenticating: mark)
                call.resolve(["iv": Data(box.nonce).base64EncodedString(), "data": (box.ciphertext + box.tag).base64EncodedString()])
            } else {
                guard data.count >= 16 else { call.reject("short"); return }
                let box = try AES.GCM.SealedBox(nonce: AES.GCM.Nonce(data: bytes("iv")), ciphertext: data.dropLast(16), tag: data.suffix(16))
                call.resolve(["data": try AES.GCM.open(box, using: key, authenticating: mark).base64EncodedString()])
            }
        } catch {
            call.reject("seal")
        }
    }

    // The app's picture on the Home Screen: the same sign on another colour (AppIcon.icon and the Icon-*.icon beside it, src/v110.js).
    @objc func icon(_ call: CAPPluginCall) {
        let wanted = call.getString("name") ?? ""
        let change = call.getString("op") == "set"
        DispatchQueue.main.async {
            let app = UIApplication.shared
            guard change, app.supportsAlternateIcons else {
                call.resolve(["name": app.alternateIconName ?? "", "can": app.supportsAlternateIcons])
                return
            }
            app.setAlternateIconName(wanted.isEmpty ? nil : wanted) { error in
                DispatchQueue.main.async {
                    call.resolve(["name": app.alternateIconName ?? "", "can": true, "ok": error == nil])
                }
            }
        }
    }

    // The bottom bar as real glass (iOS 26 and later). The page says where its own bar is, which tab is lit and whether
    // anything covers it (src/v83.js); the glass is laid over that place and a tap goes back to the page. On an earlier
    // iOS the answer is native:false and the page keeps drawing its own bar.
    @objc func nav(_ call: CAPPluginCall) {
        let show = call.getBool("show") ?? false
        let theme = call.getString("theme") ?? "dark"
        let active = call.getInt("active") ?? -1
        let barFrame = BookScanPlugin.frame(call.getObject("bar"))
        let addFrame = BookScanPlugin.frame(call.getObject("add"))
        let tabs: [[String: Any]] = (call.getArray("tabs") ?? []).compactMap { $0 as? [String: Any] }
        let icons: [[String: Any]] = (call.getArray("icons") ?? []).compactMap { $0 as? [String: Any] }
        DispatchQueue.main.async {
            if #available(iOS 26.0, *), let web = self.bridge?.webView {
                let glass = (self.glassNav as? GlassNav) ?? GlassNav(web: web)
                self.glassNav = glass
                if !icons.isEmpty { glass.setIcons(icons) }
                glass.update(show: show, theme: theme, active: active, bar: barFrame, add: addFrame, tabs: tabs)
                call.resolve(["native": true])
            } else {
                call.resolve(["native": false])
            }
        }
    }

    // The phone's own subject lifting (the one behind "lift subject from background" in Photos), on a still photo.
    // The page sends the photo and gets back, for each thing the phone sees standing out, a small on/off mask.
    // With no image it only answers whether this phone can do it (iOS 17 and later).
    @objc func subject(_ call: CAPPluginCall) {
        guard #available(iOS 17.0, *) else {
            call.resolve(["native": false])
            return
        }
        guard let text = call.getString("image") else {
            call.resolve(["native": true])
            return
        }
        DispatchQueue.global(qos: .userInitiated).async {
            guard let data = Data(base64Encoded: text.components(separatedBy: ",").last ?? text, options: .ignoreUnknownCharacters),
                  let image = UIImage(data: data)?.cgImage else {
                call.resolve(["native": true, "masks": [String](), "w": 0, "h": 0])
                return
            }
            let request = VNGenerateForegroundInstanceMaskRequest()
            let handler = VNImageRequestHandler(cgImage: image, options: [:])
            do {
                try handler.perform([request])
                guard let seen = request.results?.first else {
                    call.resolve(["native": true, "masks": [String](), "w": 0, "h": 0])
                    return
                }
                var masks: [String] = []
                var width = 0
                var height = 0
                for index in seen.allInstances.prefix(4) {
                    let buffer = try seen.generateScaledMaskForImage(forInstances: IndexSet(integer: index), from: handler)
                    if let packed = BookScanPlugin.pack(buffer) {
                        masks.append(packed.data)
                        width = packed.w
                        height = packed.h
                    }
                }
                call.resolve(["native": true, "masks": masks, "w": width, "h": height])
            } catch {
                call.resolve(["native": true, "masks": [String](), "w": 0, "h": 0, "error": error.localizedDescription])
            }
        }
    }

    // A mask as the page wants it: at most 512 on its long side, one byte a pixel (255 on, 0 off), base64.
    static func pack(_ buffer: CVPixelBuffer) -> (data: String, w: Int, h: Int)? {
        CVPixelBufferLockBaseAddress(buffer, .readOnly)
        defer { CVPixelBufferUnlockBaseAddress(buffer, .readOnly) }
        guard let base = CVPixelBufferGetBaseAddress(buffer) else { return nil }
        let width = CVPixelBufferGetWidth(buffer)
        let height = CVPixelBufferGetHeight(buffer)
        let row = CVPixelBufferGetBytesPerRow(buffer)
        let format = CVPixelBufferGetPixelFormatType(buffer)
        let floats = format == kCVPixelFormatType_OneComponent32Float
        if !floats && format != kCVPixelFormatType_OneComponent8 { return nil }
        let step = max(1, Int((Double(max(width, height)) / 512).rounded(.up)))
        let w = width / step
        let h = height / step
        if w < 4 || h < 4 { return nil }
        var out = [UInt8](repeating: 0, count: w * h)
        for y in 0..<h {
            let line = base.advanced(by: y * step * row)
            for x in 0..<w {
                let on: Bool
                if floats {
                    on = line.load(fromByteOffset: x * step * 4, as: Float32.self) > 0.5
                } else {
                    on = line.load(fromByteOffset: x * step, as: UInt8.self) > 127
                }
                if on { out[y * w + x] = 255 }
            }
        }
        return (Data(out).base64EncodedString(), w, h)
    }

    // Round buttons and small pills of the page, drawn as the system's glass. Looks only: a touch goes through to the page.
    @objc func glass(_ call: CAPPluginCall) {
        let items: [[String: Any]] = (call.getArray("items") ?? []).compactMap { $0 as? [String: Any] }
        let pics: [String: Any] = call.getObject("pics") ?? [:]
        DispatchQueue.main.async {
            if #available(iOS 26.0, *), let web = self.bridge?.webView {
                let bits = (self.glassBits as? GlassBits) ?? GlassBits(web: web)
                self.glassBits = bits
                // LAB ONLY: pressed by a script, there are no fingers here
                if let id = call.getString("labpress") { bits.press(id.isEmpty ? nil : id); call.resolve(["native": true]); return }
                bits.addPictures(pics)
                bits.update(items: items)
                call.resolve(["native": true])
            } else {
                call.resolve(["native": false])
            }
        }
    }

    static func frame(_ box: [String: Any]?) -> CGRect {
        func number(_ key: String) -> CGFloat { CGFloat((box?[key] as? NSNumber)?.doubleValue ?? 0) }
        return CGRect(x: number("x"), y: number("y"), width: number("w"), height: number("h"))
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
            // the line's own four corners (top left, top right, bottom right, bottom left; measured like the box, from
            // the top left): on a slanting page the box is far taller than the line, and the page needs the line itself
            let corners: [Double] = [found.topLeft, found.topRight, found.bottomRight, found.bottomLeft].flatMap { [Double($0.x), Double(1 - $0.y)] }
            lines.append(["t": words, "x": Double(box.minX), "y": Double(1 - box.maxY), "w": Double(box.width), "h": Double(box.height), "c": places, "q": corners])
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

// The page camera for collecting sentences: a plain, steady picture of what the phone sees and one button that takes the
// page. Nothing is marked or read while the camera is moving; the reader marks the still page afterwards.
@available(iOS 17.0, *)
final class PageTextController: UIViewController {
    var onDone: ((UIImage?) -> Void)?
    private var scanner: DataScannerViewController?
    private let hint = UILabel()
    private let shutter = UIButton(type: .custom)
    private let waiting = UIActivityIndicatorView(style: .large)
    private let lamp = UIButton(type: .system)
    private let close = UIButton(type: .system)
    private let near = UIButton(type: .system)
    private let far = UIButton(type: .system)
    private var finished = false

    override var supportedInterfaceOrientations: UIInterfaceOrientationMask { .portrait }
    override var preferredStatusBarStyle: UIStatusBarStyle { .lightContent }

    override func viewDidLoad() {
        super.viewDidLoad()
        view.backgroundColor = .black

        let camera = DataScannerViewController(
            recognizedDataTypes: [.text()],
            qualityLevel: .accurate,
            recognizesMultipleItems: false,
            isHighFrameRateTrackingEnabled: false,
            isPinchToZoomEnabled: true,
            isGuidanceEnabled: false,
            isHighlightingEnabled: false)
        addChild(camera)
        camera.view.frame = view.bounds
        camera.view.autoresizingMask = [.flexibleWidth, .flexibleHeight]
        view.addSubview(camera.view)
        camera.didMove(toParent: self)
        scanner = camera

        // The same light camera as the rest of the app: the flash at the top left, the close button at the top right,
        // one word saying what is being taken, and at the bottom the zoom and one button.
        let cream = UIColor(red: 0.949, green: 0.937, blue: 0.910, alpha: 1)
        let glass = UIColor(red: 0.165, green: 0.165, blue: 0.157, alpha: 0.5)
        let edge = UIColor(white: 1, alpha: 0.14).cgColor

        hint.text = say("line")
        hint.textColor = cream
        if let serif = UIFont.systemFont(ofSize: 17, weight: .semibold).fontDescriptor.withDesign(.serif) {
            hint.font = UIFont(descriptor: serif, size: 17)
        } else {
            hint.font = .systemFont(ofSize: 17, weight: .semibold)
        }
        hint.textAlignment = .center
        hint.numberOfLines = 2
        hint.layer.shadowColor = UIColor.black.cgColor
        hint.layer.shadowOpacity = 0.8
        hint.layer.shadowRadius = 5
        hint.layer.shadowOffset = CGSize(width: 0, height: 1)
        hint.translatesAutoresizingMaskIntoConstraints = false
        view.addSubview(hint)

        let symbol = UIImage.SymbolConfiguration(pointSize: 17, weight: .semibold)
        for (button, name, label) in [(lamp, "bolt.fill", say("flash")), (close, "xmark", say("close"))] {
            button.setImage(UIImage(systemName: name, withConfiguration: symbol), for: .normal)
            button.tintColor = cream
            button.backgroundColor = glass
            button.layer.cornerRadius = 22
            button.layer.borderWidth = 1
            button.layer.borderColor = edge
            button.accessibilityLabel = label
            button.translatesAutoresizingMaskIntoConstraints = false
            view.addSubview(button)
        }
        lamp.addTarget(self, action: #selector(switchLamp), for: .touchUpInside)
        lamp.isHidden = !(AVCaptureDevice.default(for: .video)?.hasTorch ?? false)
        close.addTarget(self, action: #selector(leave), for: .touchUpInside)

        for (button, factor) in [(near, 1), (far, 2)] {
            button.tag = factor
            button.titleLabel?.font = .systemFont(ofSize: 15, weight: .medium)
            button.layer.cornerRadius = 19
            button.layer.borderColor = edge
            button.accessibilityLabel = say("times").replacingOccurrences(of: "{1}", with: "\(factor)")
            button.addTarget(self, action: #selector(pickZoom(_:)), for: .touchUpInside)
            button.translatesAutoresizingMaskIntoConstraints = false
            view.addSubview(button)
        }
        showZoom(1)

        shutter.backgroundColor = .clear
        shutter.layer.cornerRadius = 40
        shutter.layer.borderWidth = 3
        shutter.layer.borderColor = cream.withAlphaComponent(0.8).cgColor
        shutter.accessibilityLabel = say("shot")
        shutter.addTarget(self, action: #selector(holdStill), for: .touchUpInside)
        shutter.translatesAutoresizingMaskIntoConstraints = false
        view.addSubview(shutter)
        let disc = UIView()
        disc.backgroundColor = cream
        disc.layer.cornerRadius = 33
        disc.isUserInteractionEnabled = false
        disc.translatesAutoresizingMaskIntoConstraints = false
        shutter.addSubview(disc)

        waiting.color = cream
        waiting.hidesWhenStopped = true
        waiting.translatesAutoresizingMaskIntoConstraints = false
        view.addSubview(waiting)

        let safe = view.safeAreaLayoutGuide
        NSLayoutConstraint.activate([
            lamp.leadingAnchor.constraint(equalTo: safe.leadingAnchor, constant: 16),
            lamp.topAnchor.constraint(equalTo: safe.topAnchor, constant: 12),
            lamp.widthAnchor.constraint(equalToConstant: 44),
            lamp.heightAnchor.constraint(equalToConstant: 44),

            close.trailingAnchor.constraint(equalTo: safe.trailingAnchor, constant: -16),
            close.topAnchor.constraint(equalTo: safe.topAnchor, constant: 12),
            close.widthAnchor.constraint(equalToConstant: 44),
            close.heightAnchor.constraint(equalToConstant: 44),

            hint.centerYAnchor.constraint(equalTo: close.centerYAnchor),
            hint.leadingAnchor.constraint(equalTo: lamp.trailingAnchor, constant: 12),
            hint.trailingAnchor.constraint(equalTo: close.leadingAnchor, constant: -12),

            shutter.centerXAnchor.constraint(equalTo: view.centerXAnchor),
            shutter.widthAnchor.constraint(equalToConstant: 80),
            shutter.heightAnchor.constraint(equalToConstant: 80),
            shutter.bottomAnchor.constraint(equalTo: safe.bottomAnchor, constant: -24),
            disc.centerXAnchor.constraint(equalTo: shutter.centerXAnchor),
            disc.centerYAnchor.constraint(equalTo: shutter.centerYAnchor),
            disc.widthAnchor.constraint(equalToConstant: 66),
            disc.heightAnchor.constraint(equalToConstant: 66),

            near.trailingAnchor.constraint(equalTo: view.centerXAnchor, constant: -7),
            far.leadingAnchor.constraint(equalTo: view.centerXAnchor, constant: 7),
            near.bottomAnchor.constraint(equalTo: shutter.topAnchor, constant: -22),
            far.centerYAnchor.constraint(equalTo: near.centerYAnchor),
            near.widthAnchor.constraint(equalToConstant: 38),
            near.heightAnchor.constraint(equalToConstant: 38),
            far.widthAnchor.constraint(equalToConstant: 38),
            far.heightAnchor.constraint(equalToConstant: 38),

            waiting.centerXAnchor.constraint(equalTo: shutter.centerXAnchor),
            waiting.centerYAnchor.constraint(equalTo: shutter.centerYAnchor)
        ])
    }

    // the chosen zoom is amber on a dark disc, as in the web cameras
    private func showZoom(_ factor: Int) {
        let cream = UIColor(red: 0.949, green: 0.937, blue: 0.910, alpha: 1)
        let amber = UIColor(red: 0.922, green: 0.733, blue: 0.447, alpha: 1)
        for button in [near, far] {
            let on = button.tag == factor
            button.setTitle(on ? "\(button.tag)×" : "\(button.tag)", for: .normal)
            button.setTitleColor(on ? amber : cream, for: .normal)
            button.backgroundColor = on ? UIColor(red: 0.11, green: 0.106, blue: 0.098, alpha: 0.8) : .clear
            button.layer.borderWidth = on ? 1 : 0
        }
    }

    @objc private func pickZoom(_ sender: UIButton) {
        guard let camera = scanner else { return }
        let wanted = Double(sender.tag)
        camera.zoomFactor = min(max(wanted, camera.minZoomFactor), camera.maxZoomFactor)
        showZoom(sender.tag)
    }

    @objc private func switchLamp() {
        guard let device = AVCaptureDevice.default(for: .video), device.hasTorch else { return }
        do {
            try device.lockForConfiguration()
            let lit = device.torchMode == .on
            device.torchMode = lit ? .off : .on
            device.unlockForConfiguration()
            lamp.tintColor = lit ? UIColor(red: 0.949, green: 0.937, blue: 0.910, alpha: 1) : UIColor(red: 0.922, green: 0.733, blue: 0.447, alpha: 1)
        } catch {}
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
                self.near.isHidden = true
                self.far.isHidden = true
                self.waiting.startAnimating()
                self.hint.text = say("reading")
                self.finish(photo)
            } catch {
                self.shutter.isEnabled = true
                self.hint.text = say("none")
            }
        }
    }
}

// Glass takes the side of what lies behind it: over an empty bay of the shelf it turns dark even while the page is light, and
// black words on it were lost (seen on iOS 26.5). A colour that has been through here is the page's own while the glass agrees
// with the page, and its counterpart as soon as the glass has changed sides.
@available(iOS 26.0, *)
enum GlassInk {
    static func follow(_ base: UIColor) -> UIColor {
        var red: CGFloat = 0
        var green: CGFloat = 0
        var blue: CGFloat = 0
        var alpha: CGFloat = 0
        guard base.getRed(&red, green: &green, blue: &blue, alpha: &alpha) else { return base }
        let light = 0.2126 * red + 0.7152 * green + 0.0722 * blue
        let grey = max(red, green, blue) - min(red, green, blue) < 0.06
        let rosy = red > green * 2.2
        let onDark = grey ? UIColor(white: 0.95, alpha: alpha)
            : rosy ? UIColor(red: 1, green: 0.54, blue: 0.46, alpha: alpha) : UIColor(red: 0.922, green: 0.733, blue: 0.447, alpha: alpha)
        let onLight = grey ? UIColor(white: 0.08, alpha: alpha)
            : rosy ? UIColor(red: 0.7, green: 0.25, blue: 0.18, alpha: alpha) : UIColor(red: 0.549, green: 0.318, blue: 0.094, alpha: alpha)
        return UIColor { look in
            if look.userInterfaceStyle == .dark { return light < 0.45 ? onDark : base }
            return light > 0.55 ? onLight : base
        }
    }
}

// The bottom bar drawn with the system's own glass. It lies over the page's bar, in the same place, and only shows and
// forwards: which tab is lit and what a tap does stay with the page.
@available(iOS 26.0, *)
@MainActor
final class GlassNav: NSObject {
    private weak var web: WKWebView?
    private let bar = UIVisualEffectView(effect: nil)
    private let add = UIVisualEffectView(effect: nil)
    private let pill = UIView()
    private let plus = UIButton(type: .system)
    private var buttons: [UIButton] = []
    private var names: [String] = []
    private var letters: [CGFloat] = []
    private var lastTheme = ""
    private var drawn: [(off: UIImage?, on: UIImage?)] = []
    // What each tab was last dressed for: a button is dressed again only when that changes (it was done anew for all of them each time the page
    // reported, also while something was moving).
    private var dressed: [Int: String] = [:]
    private var iconRound = 0
    private var clear = UIGlassEffect(style: .regular)
    private var filled = UIGlassEffect(style: .regular)
    private var shown = false
    private static let symbols = ["books.vertical", "calendar", "note.text", "paintbrush"]

    init(web: WKWebView) {
        self.web = web
        super.init()
        bar.isHidden = true
        add.isHidden = true
        bar.isUserInteractionEnabled = false
        add.isUserInteractionEnabled = false
        bar.accessibilityElementsHidden = true
        add.accessibilityElementsHidden = true
        bar.cornerConfiguration = .capsule()
        add.cornerConfiguration = .capsule()
        web.addSubview(bar)
        web.addSubview(add)
        pill.isUserInteractionEnabled = false
        bar.contentView.addSubview(pill)
        plus.setImage(UIImage(systemName: "plus", withConfiguration: UIImage.SymbolConfiguration(pointSize: 22, weight: .semibold)), for: .normal)
        plus.accessibilityLabel = say("add")
        plus.tag = 4
        plus.addTarget(self, action: #selector(pressed(_:)), for: .touchUpInside)
        add.contentView.addSubview(plus)
    }

    // The page's own icons, sent once as small pictures, so the glass bar shows the same drawings as the rest of the app.
    func setIcons(_ list: [[String: Any]]) {
        func picture(_ value: Any?) -> UIImage? {
            guard let text = value as? String, let data = Data(base64Encoded: text.components(separatedBy: ",").last ?? text, options: .ignoreUnknownCharacters) else { return nil }
            return UIImage(data: data, scale: 3)?.withRenderingMode(.alwaysTemplate)
        }
        drawn = list.map { (off: picture($0["off"]), on: picture($0["on"])) }
        iconRound += 1
    }

    func update(show: Bool, theme: String, active: Int, bar barFrame: CGRect, add addFrame: CGRect, tabs: [[String: Any]]) {
        let light = theme == "light"
        let ink = light ? UIColor(red: 0.078, green: 0.078, blue: 0.082, alpha: 1) : UIColor(red: 0.949, green: 0.949, blue: 0.953, alpha: 1)
        let paper = light ? UIColor(red: 0.988, green: 0.988, blue: 0.992, alpha: 1) : UIColor(red: 0.078, green: 0.078, blue: 0.082, alpha: 1)
        let amber = light ? UIColor(red: 0.549, green: 0.318, blue: 0.094, alpha: 1) : UIColor(red: 0.922, green: 0.733, blue: 0.447, alpha: 1)
        if theme != lastTheme {
            lastTheme = theme
            let look: UIUserInterfaceStyle = light ? .light : .dark
            bar.overrideUserInterfaceStyle = look
            add.overrideUserInterfaceStyle = look
            clear = UIGlassEffect(style: .regular)
            filled = UIGlassEffect(style: .regular)
            filled.tintColor = ink
            if shown {
                bar.effect = clear
                add.effect = filled
            }
            plus.tintColor = paper
            pill.backgroundColor = GlassInk.follow(ink.withAlphaComponent(0.1))
        }
        if bar.frame != barFrame { bar.frame = barFrame }
        if add.frame != addFrame {
            add.frame = addFrame
            plus.frame = CGRect(origin: .zero, size: addFrame.size)
        }

        let labels = tabs.map { ($0["label"] as? String) ?? "" }
        let sizes = tabs.map { CGFloat((($0["fs"] as? NSNumber)?.doubleValue) ?? 11) }
        if labels != names || sizes != letters {
            names = labels
            letters = sizes
            for old in buttons { old.removeFromSuperview() }
            buttons = []
            dressed = [:]
            for (index, label) in labels.enumerated() {
                let button = UIButton(type: .system)
                var look = UIButton.Configuration.plain()
                let symbol = index < GlassNav.symbols.count ? GlassNav.symbols[index] : "circle"
                look.image = UIImage(systemName: symbol, withConfiguration: UIImage.SymbolConfiguration(pointSize: 17, weight: .medium))
                look.imagePlacement = .top
                look.imagePadding = 3
                look.contentInsets = NSDirectionalEdgeInsets(top: 0, leading: 0, bottom: 0, trailing: 0)
                var title = AttributedString(label)
                title.font = UIFont.systemFont(ofSize: min(11, max(8, index < sizes.count ? sizes[index] : 11)), weight: .semibold)
                look.attributedTitle = title
                button.configuration = look
                button.tag = index
                button.accessibilityLabel = label
                button.addTarget(self, action: #selector(pressed(_:)), for: .touchUpInside)
                bar.contentView.addSubview(button)
                buttons.append(button)
            }
        }
        for (index, tab) in tabs.enumerated() where index < buttons.count {
            let place = BookScanPlugin.frame(tab)
            let button = buttons[index]
            let spot = place.offsetBy(dx: -barFrame.minX, dy: -barFrame.minY)
            if button.frame != spot { button.frame = spot }
            let dress = "\(theme) \(index == active) \(iconRound)"
            if dressed[index] == dress { continue }
            dressed[index] = dress
            var look = button.configuration
            look?.baseForegroundColor = GlassInk.follow(index == active ? amber : ink.withAlphaComponent(0.82))
            if index < drawn.count, let own = (index == active ? drawn[index].on : drawn[index].off) ?? drawn[index].off {
                look?.image = own
            }
            button.configuration = look
        }
        if active >= 0 && active < buttons.count {
            let place = buttons[active].frame
            pill.layer.cornerRadius = place.height / 2
            if pill.isHidden || !shown {
                pill.frame = place
            } else if pill.frame != place {
                // the mark slides to the tab that was chosen
                UIView.animate(springDuration: 0.36, bounce: 0) { self.pill.frame = place }
            }
            pill.isHidden = false
        } else {
            pill.isHidden = true
        }
        appear(show && barFrame.width >= 40 && barFrame.height >= 20)
    }

    // Glass forms and dissolves; it does not switch on and off.
    private func appear(_ show: Bool) {
        guard show != shown else { return }
        shown = show
        if show {
            if bar.isHidden {
                bar.effect = nil
                add.effect = nil
                bar.contentView.alpha = 0
                add.contentView.alpha = 0
                bar.isHidden = false
                add.isHidden = false
            }
            UIView.animate(withDuration: 0.24, delay: 0, options: [.beginFromCurrentState, .curveEaseOut]) {
                self.bar.effect = self.clear
                self.add.effect = self.filled
                self.bar.contentView.alpha = 1
                self.add.contentView.alpha = 1
            }
        } else {
            UIView.animate(withDuration: 0.13, delay: 0, options: [.beginFromCurrentState, .curveEaseIn], animations: {
                self.bar.effect = nil
                self.add.effect = nil
                self.bar.contentView.alpha = 0
                self.add.contentView.alpha = 0
            }, completion: { _ in
                if !self.shown {
                    self.bar.isHidden = true
                    self.add.isHidden = true
                }
            })
        }
    }

    @objc private func pressed(_ sender: UIButton) {
        web?.evaluateJavaScript("window.RWNAV&&window.RWNAV.tap(\(sender.tag))", completionHandler: nil)
    }
}

// Small floating controls of the page (round buttons, short pills) as real glass. The page says where each one is, what
// picture or word it carries and in which colour; this only draws. Nothing here takes a touch.
@available(iOS 26.0, *)
@MainActor
final class GlassBits: NSObject {
    private weak var web: WKWebView?
    private var views: [String: UIVisualEffectView] = [:]
    private var images: [String: UIImageView] = [:]
    private var labels: [String: UILabel] = [:]
    private var looks: [String: Bool] = [:]
    private var pictures: [String: UIImage] = [:]
    // what each was last drawn from: one that has not changed is left alone
    private var last: [String: NSDictionary] = [:]
    // The look each glass had come to by itself when it was taken away; it starts with that the next time. (New glass over dark wood came up white in the
    // light theme and turned dark half a second later, at every return to the shelf.)
    private var settled: [String: (dark: Bool, style: UIUserInterfaceStyle)] = [:]
    private var held: String?

    init(web: WKWebView) {
        self.web = web
        super.init()
        // (v166) The page used to make its own button a little smaller under the finger; it is not seen, and its glass, told of the new size a moment
        // later, was fitted round it in jumps. Now the glass itself gives way, with all that lies on it, and the page leaves the size of such a button alone.
        let watch = TouchWatch(target: nil, action: nil)
        watch.changed = { [weak self] place in self?.press(at: place) }
        web.addGestureRecognizer(watch)
    }

    // A finger at this place (none: it has gone): the glass under it is a little smaller until it leaves, then it springs back.
    private func press(at place: CGPoint?) {
        let id = place.flatMap { point in
            views.first(where: { $0.value.effect != nil && $0.value.frame.insetBy(dx: -4, dy: -4).contains(point) })?.key
        }
        press(id)
    }

    func press(_ id: String?) {
        if id == held { return }
        if let old = held, let view = views[old] {
            UIView.animate(withDuration: 0.42, delay: 0, usingSpringWithDamping: 0.6, initialSpringVelocity: 0.5,
                           options: [.allowUserInteraction, .beginFromCurrentState]) { view.transform = .identity }
        }
        held = id
        if let id = id, let view = views[id], !UIAccessibility.isReduceMotionEnabled {
            UIView.animate(withDuration: 0.13, delay: 0, options: [.allowUserInteraction, .beginFromCurrentState, .curveEaseOut]) {
                // (v168: by about 2½ points at each side whatever its size — 7 in 100 was nearly 6 points of the "2칸" pill; the page gives its own buttons the same)
                let give = min(0.985, max(0.94, 1 - 5 / max(view.bounds.width, view.bounds.height, 1)))
                view.transform = CGAffineTransform(scaleX: give, y: give)
            }
        }
    }

    func addPictures(_ list: [String: Any]) {
        for (key, value) in list {
            guard let text = value as? String,
                  let data = Data(base64Encoded: text.components(separatedBy: ",").last ?? text, options: .ignoreUnknownCharacters),
                  let image = UIImage(data: data, scale: 3) else { continue }
            pictures[key] = image.withRenderingMode(.alwaysTemplate)
        }
    }

    private static func color(_ value: Any?) -> UIColor {
        let parts = (value as? [Any] ?? []).map { CGFloat(($0 as? NSNumber)?.doubleValue ?? 0) }
        if parts.count < 3 { return .label }
        return UIColor(red: parts[0] / 255, green: parts[1] / 255, blue: parts[2] / 255, alpha: parts.count > 3 ? parts[3] : 1)
    }

    func update(items: [[String: Any]]) {
        guard let web = web else { return }
        var alive = Set<String>()
        for item in items {
            guard let id = item["id"] as? String else { continue }
            let place = BookScanPlugin.frame(item)
            if place.width < 20 || place.height < 20 { continue }
            alive.insert(id)
            if views[id] != nil, let was = last[id], was.isEqual(to: item) { continue }
            last[id] = item as NSDictionary
            let dark = (item["dark"] as? Bool) ?? true
            let view: UIVisualEffectView
            var fresh = false
            if let old = views[id] {
                view = old
            } else {
                view = UIVisualEffectView(effect: nil)
                view.isUserInteractionEnabled = false
                view.accessibilityElementsHidden = true
                view.cornerConfiguration = .capsule()
                web.addSubview(view)
                views[id] = view
                fresh = true
            }
            // (its place without the press it may be under)
            view.bounds = CGRect(origin: .zero, size: place.size)
            view.center = CGPoint(x: place.midX, y: place.midY)
            if looks[id] != dark {
                looks[id] = dark
                // (over dark wood it is dark glass from the start, whatever the theme; the page says so)
                let deep = (item["back"] as? NSNumber)?.boolValue ?? false
                var style: UIUserInterfaceStyle = dark || deep ? .dark : .light
                if fresh, !deep, let was = settled[id], was.dark == dark { style = was.style }
                view.overrideUserInterfaceStyle = style
                let effect = UIGlassEffect(style: .regular)
                if fresh {
                    UIView.animate(withDuration: 0.18) { view.effect = effect }
                } else {
                    view.effect = effect
                }
            }
            let tint = GlassInk.follow(GlassBits.color(item["color"]))
            let alpha = CGFloat((item["alpha"] as? NSNumber)?.doubleValue ?? 1)
            if let key = item["icon"] as? String, let picture = pictures[key] {
                let image: UIImageView
                if let old = images[id] {
                    image = old
                } else {
                    image = UIImageView()
                    image.contentMode = .scaleAspectFit
                    view.contentView.addSubview(image)
                    images[id] = image
                }
                image.image = picture
                image.tintColor = tint
                image.alpha = alpha
                image.frame = BookScanPlugin.frame(item["ibox"] as? [String: Any])
                image.isHidden = false
            } else {
                images[id]?.isHidden = true
            }
            if let text = item["text"] as? String {
                let label: UILabel
                if let old = labels[id] {
                    label = old
                } else {
                    label = UILabel()
                    label.textAlignment = .center
                    label.adjustsFontSizeToFitWidth = true
                    label.minimumScaleFactor = 0.7
                    view.contentView.addSubview(label)
                    labels[id] = label
                }
                let size = CGFloat((item["size"] as? NSNumber)?.doubleValue ?? 15)
                let heavy = ((item["weight"] as? NSNumber)?.doubleValue ?? 500) >= 600
                var font = UIFont.systemFont(ofSize: size, weight: heavy ? .semibold : .medium)
                if (item["serif"] as? Bool) == true, let design = font.fontDescriptor.withDesign(.serif) {
                    font = UIFont(descriptor: design, size: size)
                }
                label.font = font
                label.text = text
                label.textColor = tint
                label.alpha = alpha
                let spot = BookScanPlugin.frame(item["tbox"] as? [String: Any])
                label.frame = spot.width > 1 ? spot.insetBy(dx: -3, dy: -2) : CGRect(origin: .zero, size: place.size).insetBy(dx: 4, dy: 0)
                label.isHidden = false
            } else {
                labels[id]?.isHidden = true
            }
        }
        let gone = views.keys.filter { !alive.contains($0) }
        for id in gone {
            if held == id { held = nil }
            if let leaving = views[id] {
                let now = leaving.contentView.traitCollection.userInterfaceStyle
                if let dark = looks[id], now != .unspecified { settled[id] = (dark: dark, style: now) }
                UIView.animate(withDuration: 0.1, delay: 0, options: [.curveEaseIn], animations: {
                    leaving.effect = nil
                    leaving.contentView.alpha = 0
                }, completion: { _ in leaving.removeFromSuperview() })
            }
            views[id] = nil
            last[id] = nil
            images[id] = nil
            labels[id] = nil
            looks[id] = nil
        }
    }
}

/// Says where a finger is on the page, and takes nothing away from it.
final class TouchWatch: UIGestureRecognizer {
    var changed: ((CGPoint?) -> Void)?

    override init(target: Any?, action: Selector?) {
        super.init(target: target, action: action)
        cancelsTouchesInView = false
        delaysTouchesBegan = false
        delaysTouchesEnded = false
    }

    private func tell(_ event: UIEvent) {
        let down = (event.allTouches ?? []).filter { $0.phase != .ended && $0.phase != .cancelled }
        changed?(down.count == 1 ? down.first?.location(in: view) : nil)
    }

    override func touchesBegan(_ touches: Set<UITouch>, with event: UIEvent) { tell(event) }
    override func touchesMoved(_ touches: Set<UITouch>, with event: UIEvent) { tell(event) }
    override func touchesEnded(_ touches: Set<UITouch>, with event: UIEvent) { gone(event) }
    override func touchesCancelled(_ touches: Set<UITouch>, with event: UIEvent) { gone(event) }

    private func gone(_ event: UIEvent) {
        tell(event)
        if (event.allTouches ?? []).allSatisfy({ $0.phase == .ended || $0.phase == .cancelled }) { state = .failed }
    }

    override func reset() { changed?(nil) }
    override func canPrevent(_ other: UIGestureRecognizer) -> Bool { false }
    override func canBePrevented(by other: UIGestureRecognizer) -> Bool { false }
}

class MainViewController: CAPBridgeViewController {
    override func capacitorDidLoad() {
        bridge?.registerPluginInstance(BookScanPlugin())
        DiaryDrop.shared.web = webView
        Shop.shared.watch(webView)
        // Between the launch screen and the first drawing of the page: the same ground as both (Splash in the assets, the
        // light and the dark page in src/v74.js), following the phone.
        let ground = UIColor { look in
            look.userInterfaceStyle == .dark
                ? UIColor(red: 13 / 255, green: 13 / 255, blue: 14 / 255, alpha: 1)
                : UIColor(red: 245 / 255, green: 245 / 255, blue: 246 / 255, alpha: 1)
        }
        webView?.backgroundColor = ground
        webView?.scrollView.backgroundColor = ground
        KeyRoom.shared.watch(webView)
        // LAB ONLY (never on main): a script given at launch runs before the page
        if let js = ProcessInfo.processInfo.environment["RWJS"], !js.isEmpty {
            webView?.configuration.userContentController.addUserScript(WKUserScript(source: js, injectionTime: .atDocumentStart, forMainFrameOnly: true))
        }
    }
}

/// The keyboard tells the page how much of it it is going to cover, before it comes and before it goes: the sheets that take words
/// move with it (src/v107.js).
final class KeyRoom: NSObject {
    static let shared = KeyRoom()
    private weak var web: WKWebView?

    func watch(_ view: WKWebView?) {
        web = view
        let bell = NotificationCenter.default
        bell.removeObserver(self)
        bell.addObserver(self, selector: #selector(moves(_:)), name: UIResponder.keyboardWillChangeFrameNotification, object: nil)
        bell.addObserver(self, selector: #selector(moves(_:)), name: UIResponder.keyboardWillHideNotification, object: nil)
    }

    @objc private func moves(_ note: Notification) {
        guard let web = web, let screen = web.window?.screen,
              let end = (note.userInfo?[UIResponder.keyboardFrameEndUserInfoKey] as? NSValue)?.cgRectValue else { return }
        let box = web.convert(end, from: screen.coordinateSpace)
        let leaves = note.name == UIResponder.keyboardWillHideNotification
        let covered = leaves ? 0 : max(0, web.bounds.maxY - box.minY)
        let time = (note.userInfo?[UIResponder.keyboardAnimationDurationUserInfoKey] as? NSNumber)?.doubleValue ?? 0.25
        web.evaluateJavaScript("window.RWKB&&window.RWKB(\(Int(covered.rounded())),\(time))", completionHandler: nil)
    }
}

