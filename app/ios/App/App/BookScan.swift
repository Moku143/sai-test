import UIKit
import VisionKit
import Vision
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
        CAPPluginMethod(name: "text", returnType: CAPPluginReturnPromise)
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
                  let image = UIImage(data: data)?.cgImage else { call.reject("bad image"); return }
            let request = VNRecognizeTextRequest()
            request.recognitionLevel = .accurate
            request.usesLanguageCorrection = true
            if #available(iOS 16.0, *) {
                request.revision = VNRecognizeTextRequestRevision3
            }
            let known = (try? request.supportedRecognitionLanguages()) ?? []
            let langs = wanted.filter { known.contains($0) }
            if !langs.isEmpty { request.recognitionLanguages = langs }
            do {
                try VNImageRequestHandler(cgImage: image, options: [:]).perform([request])
            } catch {
                call.reject(error.localizedDescription)
                return
            }
            var lines: [[String: Any]] = []
            for found in request.results ?? [] {
                guard let best = found.topCandidates(1).first else { continue }
                let box = found.boundingBox
                lines.append(["t": best.string, "x": Double(box.minX), "y": Double(1 - box.maxY), "w": Double(box.width), "h": Double(box.height)])
            }
            call.resolve(["lines": lines])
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

class MainViewController: CAPBridgeViewController {
    override func capacitorDidLoad() {
        bridge?.registerPluginInstance(BookScanPlugin())
    }
}
