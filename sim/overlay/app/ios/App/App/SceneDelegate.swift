import UIKit
import Capacitor

class SceneDelegate: UIResponder, UIWindowSceneDelegate {
    var window: UIWindow?

    func scene(_ scene: UIScene, willConnectTo session: UISceneSession, options connectionOptions: UIScene.ConnectionOptions) {
        guard let windowScene = scene as? UIWindowScene else { return }

        window = UIWindow(windowScene: windowScene)
        window?.rootViewController = MainViewController()
        window?.makeKeyAndVisible()

        receive(connectionOptions.urlContexts)
        SceneDelegateProxy.shared.scene(scene, willConnectTo: session, options: connectionOptions)
    }

    func scene(_ scene: UIScene, openURLContexts URLContexts: Set<UIOpenURLContext>) {
        receive(URLContexts)
        SceneDelegateProxy.shared.scene(scene, openURLContexts: URLContexts)
    }

    func scene(_ scene: UIScene, continue userActivity: NSUserActivity) {
        SceneDelegateProxy.shared.scene(scene, continue: userActivity)
    }

    // A diary someone sent (AirDrop, a message, Files) opens the app. The page is told once the file is here; while the
    // page is still loading nobody listens, and it asks by itself when it is ready (src/v97.js).
    private func receive(_ contexts: Set<UIOpenURLContext>) {
        // A link that came with AirDrop says where the diary is to be fetched (DiaryDrop.swift).
        if let ticket = contexts.lazy.compactMap({ DropTicket($0.url) }).first { DiaryDrop.shared.fetch(ticket) }
        DiaryMail.take(contexts.map { $0.url }) { [weak self] in
            let page = (self?.window?.rootViewController as? CAPBridgeViewController)?.webView
            page?.evaluateJavaScript("window.RWMAIL&&window.RWMAIL()", completionHandler: nil)
        }
    }
}

// Received diaries wait in a folder of the app's own until the page has put them on the shelf, so that none is lost when
// the app is closed in between.
enum DiaryMail {
    private static let kind = "saidiary"
    private static let limit = 80 * 1024 * 1024

    private static func folder() -> URL? {
        let files = FileManager.default
        guard let base = try? files.url(for: .applicationSupportDirectory, in: .userDomainMask, appropriateFor: nil, create: true) else {
            return nil
        }
        let place = base.appendingPathComponent("DiaryMail", isDirectory: true)
        try? files.createDirectory(at: place, withIntermediateDirectories: true)
        return place
    }

    // Copies the files off the main thread (one that lies in iCloud may first have to be fetched) and then says so.
    static func take(_ urls: [URL], then tell: @escaping () -> Void) {
        let diaries = urls.filter { $0.isFileURL && $0.pathExtension.lowercased() == kind }
        guard !diaries.isEmpty else { return }
        DispatchQueue.global(qos: .userInitiated).async {
            guard let place = folder() else { return }
            let files = FileManager.default
            var came = false
            for url in diaries {
                let scoped = url.startAccessingSecurityScopedResource()
                var fault: NSError?
                NSFileCoordinator().coordinate(readingItemAt: url, options: [], error: &fault) { real in
                    let copy = place.appendingPathComponent(UUID().uuidString).appendingPathExtension(kind)
                    if (try? files.copyItem(at: real, to: copy)) != nil { came = true }
                }
                if scoped { url.stopAccessingSecurityScopedResource() }
                // What iOS put into the app's own inbox was meant for us and is not needed twice.
                if url.path.contains("/Documents/Inbox/") { try? files.removeItem(at: url) }
            }
            if came { DispatchQueue.main.async { tell() } }
        }
    }

    // What is waiting, the oldest first. A file that cannot be read comes with an empty text: the page says so and lets it go.
    static func waiting() -> [[String: String]] {
        let keys: [URLResourceKey] = [.addedToDirectoryDateKey, .fileSizeKey]
        guard let place = folder(),
              let all = try? FileManager.default.contentsOfDirectory(at: place, includingPropertiesForKeys: keys) else { return [] }
        func came(_ url: URL) -> Date {
            (try? url.resourceValues(forKeys: [.addedToDirectoryDateKey]))?.addedToDirectoryDate ?? .distantPast
        }
        return all.filter { $0.pathExtension == kind }.sorted { came($0) < came($1) }.map { url in
            let size = (try? url.resourceValues(forKeys: [.fileSizeKey]))?.fileSize ?? 0
            let text = size <= limit ? (try? String(contentsOf: url, encoding: .utf8)) : nil
            return ["id": url.lastPathComponent, "text": text ?? ""]
        }
    }

    static func done(_ id: String) {
        guard !id.contains("/"), id.hasSuffix("." + kind), let place = folder() else { return }
        try? FileManager.default.removeItem(at: place.appendingPathComponent(id))
    }
}
