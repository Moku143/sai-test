import Foundation
import UIKit
import Security
import CryptoKit

/// A second copy of the shelf in the reader's own iCloud (src/v114.js). It lies in the app's part of iCloud Drive, outside "Documents": the
/// Files app does not show it, only the reader's own devices can open it, and it stays when the app is deleted.
///
///     bk-<device>-<install>/info.json   when, how many, which records (written last)
///                           state.json  places on the shelf, settings
///                           shop.json   diaries paid for and not yet made
///                           r/<record>/ r.json and the photos in it, a file each: only what changed is sent again
///
/// Every install writes to a folder of its own. A phone that has not heard yet that there is a backup can never write over one.
final class CloudBackup {
    static let shared = CloudBackup()

    /// One question of the page.
    struct Ask {
        var op = ""
        var id = ""
        var name = ""
        var names: [String] = []
        var text: String?
        var data: String?
        var more = false
        var at = 0
        var time = 0.0
        var books = 0
        var diaries = 0
    }

    private static let home = "iCloud.app.readwood.ios"
    private static let most = 64 * 1024 * 1024
    private static let piece = 900_000   // divisible by three: the pieces of a file join up as base64

    private let files = FileManager.default
    private let pen = DispatchQueue(label: "app.readwood.cloud.write", qos: .utility)
    private let eye = DispatchQueue(label: "app.readwood.cloud.read", qos: .userInitiated)
    private let lock = NSLock()
    private var room: URL?                                         // behind the lock, like the next
    private var whose: (NSCoding & NSCopying & NSObjectProtocol)?
    private var parts: [String: Data] = [:]                        // pen
    private var held: (name: String, data: Data)?                  // eye
    private var cards: [String: (Date, [String: Any])] = [:]       // eye
    private var search: NSMetadataQuery?                           // main, like all below
    private var ear: NSObjectProtocol?
    private var gathered = false
    private var looking = false
    private var seen: [[String: Any]] = []

    func answer(_ ask: Ask, then tell: @escaping ([String: Any]) -> Void) {
        DispatchQueue.main.async {
            switch ask.op {
            case "look":
                self.look(then: tell)
            case "rest":
                self.rest()
                tell([:])
            case "get", "want", "back":
                self.eye.async { tell(self.read(ask)) }
            default:
                // What was begun is finished, also when the app is left at that moment.
                var task = UIBackgroundTaskIdentifier.invalid
                task = UIApplication.shared.beginBackgroundTask(withName: "cloud") {
                    UIApplication.shared.endBackgroundTask(task)
                    task = .invalid
                }
                self.pen.async {
                    tell(self.write(ask))
                    DispatchQueue.main.async {
                        guard task != .invalid else { return }
                        UIApplication.shared.endBackgroundTask(task)
                        task = .invalid
                    }
                }
            }
        }
    }

    // MARK: where

    /// The app's part of iCloud Drive; nil while iCloud is off for this app. Never on the main thread: the first time the system takes a while.
    private func place() -> URL? {
        #if targetEnvironment(simulator)
        // The iPhone in GitHub's Mac has no Apple account: a folder outside the app stands in for iCloud.
        guard let path = ProcessInfo.processInfo.environment["RW_CLOUD"] else { return nil }
        let room = URL(fileURLWithPath: path, isDirectory: true)
        try? files.createDirectory(at: room, withIntermediateDirectories: true)
        return room
        #else
        guard let token = files.ubiquityIdentityToken else { return nil }
        lock.lock()
        defer { lock.unlock() }
        if let room = room, let whose = whose, whose.isEqual(token) { return room }
        room = files.url(forUbiquityContainerIdentifier: CloudBackup.home)
        whose = token
        return room
        #endif
    }

    private func fits(_ text: String, _ rule: String) -> Bool { text.range(of: rule, options: .regularExpression) != nil }

    private func way(_ id: String, _ name: String = "") -> URL? {
        guard fits(id, "^bk-[A-Za-z0-9]{4,40}-[A-Za-z0-9]{4,40}$"), let room = place() else { return nil }
        var url = room.appendingPathComponent(id, isDirectory: true)
        guard !name.isEmpty else { return url }
        let bits = name.components(separatedBy: "/")
        guard bits.count <= 3, bits.allSatisfy({ fits($0, "^[A-Za-z0-9_][A-Za-z0-9_.-]{0,150}$") }) else { return nil }
        for bit in bits { url.appendPathComponent(bit) }
        return url
    }

    /// What lies in a folder, also what iCloud has not brought to this phone (".name.icloud" stands for it on older systems).
    private func names(in folder: URL) -> [String] {
        ((try? files.contentsOfDirectory(atPath: folder.path)) ?? []).map {
            $0.hasPrefix(".") && $0.hasSuffix(".icloud") ? String($0.dropFirst().dropLast(7)) : $0
        }
    }

    /// Whose iCloud it is, as a short sign that says nothing else.
    private func account() -> String {
        guard let token = files.ubiquityIdentityToken,
              let data = try? NSKeyedArchiver.archivedData(withRootObject: token, requiringSecureCoding: false) else { return "-" }
        return SHA256.hash(data: data).prefix(8).map { String(format: "%02x", $0) }.joined()
    }

    // MARK: writing

    private func write(_ ask: Ask) -> [String: Any] {
        if ask.op == "state" { return state(ask.id) }
        guard let spot = way(ask.id, ask.name) else { return ["err": place() == nil ? "off" : "name"] }
        switch ask.op {
        case "have":
            return ["names": names(in: spot)]
        case "put":
            let key = ask.id + "/" + ask.name
            var whole = parts.removeValue(forKey: key) ?? Data()
            if let data = ask.data {
                guard let bytes = Data(base64Encoded: data) else { return ["err": "data"] }
                whole.append(bytes)
            } else {
                whole.append(Data((ask.text ?? "").utf8))
            }
            if ask.more {
                parts[key] = whole
                return ["ok": true]
            }
            if let bad = save(whole, to: spot) { return ["err": bad] }
            return ["ok": true]
        case "tidy":
            let keep = Set(ask.names)
            for name in names(in: spot) where !keep.contains(name) {
                if let old = way(ask.id, ask.name + "/" + name) { remove(old) }
            }
            return ["ok": true]
        case "del":
            for name in ask.names { if let old = way(ask.id, name) { remove(old) } }
            return ["ok": true]
        case "done":
            if let book = try? JSONEncoder().encode(Ledger.read()) { _ = save(book, to: spot.appendingPathComponent("shop.json")) }
            var mark = CloudMark.read()
            mark.id = ask.id
            mark.at = ask.time
            mark.books = ask.books
            mark.diaries = ask.diaries
            mark.write()
            return ["ok": true]
        case "wait":
            return waiting(spot)
        case "drop":
            remove(spot)
            var mark = CloudMark.read()
            if mark.id == ask.id {
                mark.id = ""
                mark.write()
            }
            return ["ok": !files.fileExists(atPath: spot.path)]
        default:
            return ["err": "op"]
        }
    }

    /// Is iCloud there, whose is it, which phone is this, and what did this phone keep last (also an app that has been deleted since).
    private func state(_ id: String) -> [String: Any] {
        guard var mark = CloudMark.look() else { return ["on": false, "dev": ""] }   // (the keychain does not answer just now: another time)
        if mark.dev.isEmpty {
            mark.dev = String(UUID().uuidString.replacingOccurrences(of: "-", with: "").lowercased().prefix(12))
            mark.write()
        }
        var said: [String: Any] = ["on": false, "dev": mark.dev]
        guard place() != nil else { return said }
        said["on"] = true
        said["tok"] = account()
        if !mark.id.isEmpty { said["was"] = ["id": mark.id, "at": mark.at, "nb": mark.books, "nd": mark.diaries] }
        if let folder = way(id) { said["there"] = names(in: folder).contains("info.json") }
        return said
    }

    private func save(_ data: Data, to url: URL) -> String? {
        do { try files.createDirectory(at: url.deletingLastPathComponent(), withIntermediateDirectories: true) } catch { return why(error) }
        var fault: NSError?
        var bad: Error?
        NSFileCoordinator().coordinate(writingItemAt: url, options: .forReplacing, error: &fault) { real in
            do { try data.write(to: real, options: .atomic) } catch { bad = error }
        }
        if let bad = bad { return why(bad) }
        if let fault = fault { return why(fault) }
        return nil
    }

    private func why(_ error: Error) -> String {
        let fault = error as NSError
        if fault.domain == NSCocoaErrorDomain, fault.code == NSFileWriteOutOfSpaceError { return "room" }
        return "\(fault.domain) \(fault.code)"
    }

    private func remove(_ url: URL) {
        var fault: NSError?
        NSFileCoordinator().coordinate(writingItemAt: url, options: .forDeleting, error: &fault) { real in
            try? self.files.removeItem(at: real)
        }
    }

    /// How much of a backup has not gone up to iCloud yet, and whether that is because it is full.
    private func waiting(_ folder: URL) -> [String: Any] {
        let keys: Set<URLResourceKey> = [.isRegularFileKey, .ubiquitousItemIsUploadedKey, .ubiquitousItemUploadingErrorKey]
        var count = 0
        var full = false
        guard let all = files.enumerator(at: folder, includingPropertiesForKeys: Array(keys)) else { return ["n": 0, "full": false] }
        for case let url as URL in all {
            guard let what = try? url.resourceValues(forKeys: keys), what.isRegularFile == true, what.ubiquitousItemIsUploaded == false else { continue }
            count += 1
            if let fault = what.ubiquitousItemUploadingError, fault.code == NSUbiquitousFileNotUploadedDueToQuotaError { full = true }
        }
        return ["n": count, "full": full]
    }

    // MARK: finding

    /// Every backup iCloud knows of. After an install the system hears of them little by little: the page asks again, and what has come is answered.
    private func look(then tell: @escaping ([String: Any]) -> Void) {
        if search == nil { begin() }
        let done = gathered
        guard !looking else {
            tell(["on": true, "done": false, "list": seen])
            return
        }
        looking = true
        var ids = Set<String>()
        if let query = search {
            query.disableUpdates()
            for i in 0..<query.resultCount {
                guard let item = query.result(at: i) as? NSMetadataItem, let url = item.value(forAttribute: NSMetadataItemURLKey) as? URL else { continue }
                ids.insert(url.deletingLastPathComponent().lastPathComponent)
            }
            query.enableUpdates()
        }
        let heard = ids
        eye.async {
            let room = self.place()
            let here = room.map { self.names(in: $0).filter { $0.hasPrefix("bk-") } } ?? []
            let list = heard.union(here).sorted().compactMap { self.card($0) }
            DispatchQueue.main.async {
                self.seen = list
                self.looking = false
                tell(["on": room != nil, "done": done, "list": list])
            }
        }
    }

    private func begin() {
        gathered = false
        #if targetEnvironment(simulator)
        gathered = true
        #else
        let query = NSMetadataQuery()
        search = query
        query.searchScopes = [NSMetadataQueryUbiquitousDataScope]
        query.predicate = NSPredicate(format: "%K == %@", NSMetadataItemFSNameKey, "info.json")
        ear = NotificationCenter.default.addObserver(forName: .NSMetadataQueryDidFinishGathering, object: query, queue: .main) { [weak self] _ in
            self?.gathered = true
        }
        // (the app's place in iCloud has to have been asked for once before anything is found in it)
        eye.async {
            _ = self.place()
            DispatchQueue.main.async { query.start() }
        }
        #endif
    }

    private func rest() {
        search?.stop()
        search = nil
        if let ear = ear { NotificationCenter.default.removeObserver(ear) }
        ear = nil
        gathered = false
    }

    /// What a backup says of itself (info.json), read again only when it has changed.
    private func card(_ id: String) -> [String: Any]? {
        guard let url = way(id, "info.json") else { return nil }
        let day = (try? url.resourceValues(forKeys: [.contentModificationDateKey]))?.contentModificationDate ?? .distantPast
        if let known = cards[id], known.0 == day, day != .distantPast { return known.1 }
        guard let text = bytes(of: url, wait: 4), var card = (try? JSONSerialization.jsonObject(with: text)) as? [String: Any] else { return nil }
        card["id"] = id
        card["u"] = nil
        cards[id] = (day, card)
        return card
    }

    // MARK: reading

    private func read(_ ask: Ask) -> [String: Any] {
        switch ask.op {
        case "want":
            for name in ask.names { if let url = way(ask.id, name) { fetch(url) } }
            return ["ok": true]
        case "back":
            // Diaries paid for and not yet made: only where nothing was ever bought on this phone (its own book knows better).
            if let url = way(ask.id, "shop.json"), let kept = bytes(of: url, wait: 8), let old = try? JSONDecoder().decode(Ledger.self, from: kept) {
                let now = Ledger.read()
                if now.left == 0, now.seen.isEmpty, now.back.isEmpty { old.write() }
            }
            return ["ok": true]
        default:
            let name = ask.id + "/" + ask.name
            if ask.at == 0 || held?.name != name {
                held = nil
                guard let url = way(ask.id, ask.name), let whole = bytes(of: url, wait: ask.time > 0 ? ask.time : 30) else { return ["miss": true] }
                held = (name, whole)
            }
            guard let data = held?.data, ask.at <= data.count else { return ["miss": true] }
            let end = min(data.count, ask.at + CloudBackup.piece)
            let bit = data.subdata(in: ask.at..<end).base64EncodedString()
            if end == data.count { held = nil }
            return ["data": bit, "next": end, "end": end == data.count]
        }
    }

    private func fetch(_ url: URL) {
        #if !targetEnvironment(simulator)
        try? files.startDownloadingUbiquitousItem(at: url)
        #endif
    }

    /// A file as it is in iCloud: it is brought here first if it has to be, for `wait` seconds at most.
    private func bytes(of url: URL, wait: TimeInterval) -> Data? {
        fetch(url)
        let keeper = NSFileCoordinator()
        let end = DispatchWorkItem { keeper.cancel() }
        DispatchQueue.global(qos: .utility).asyncAfter(deadline: .now() + wait, execute: end)
        defer { end.cancel() }
        var fault: NSError?
        var data: Data?
        keeper.coordinate(readingItemAt: url, options: .withoutChanges, error: &fault) { real in
            if let size = (try? real.resourceValues(forKeys: [.fileSizeKey]))?.fileSize, size > CloudBackup.most { return }
            data = try? Data(contentsOf: real)
        }
        return data
    }
}

/// Which phone this is and what it kept last. In the keychain, for this phone only: still there after the app was deleted, not handed on to a
/// new phone (which may be used beside this one).
struct CloudMark: Codable {
    var dev = ""
    var id = ""
    var at = 0.0
    var books = 0
    var diaries = 0

    private static var spare: CloudMark?
    private static var place: [String: Any] {
        [kSecClass as String: kSecClassGenericPassword, kSecAttrService as String: "app.readwood.ios.cloud", kSecAttrAccount as String: "mark"]
    }

    static func read() -> CloudMark { look() ?? CloudMark() }

    /// Nil when the keychain could not be asked, which is not the same as nothing being there: the phone's own name must not be made anew then.
    static func look() -> CloudMark? {
        var kept: Data?
        #if targetEnvironment(simulator)
        if let path = ProcessInfo.processInfo.environment["RW_CLOUD"] { kept = try? Data(contentsOf: URL(fileURLWithPath: path + ".mark")) }
        #else
        var ask = place
        ask[kSecReturnData as String] = true
        ask[kSecMatchLimit as String] = kSecMatchLimitOne
        var found: CFTypeRef?
        let answer = SecItemCopyMatching(ask as CFDictionary, &found)
        if answer == errSecSuccess { kept = found as? Data } else if answer != errSecItemNotFound, spare == nil { return nil }
        #endif
        if let data = kept, let mark = try? JSONDecoder().decode(CloudMark.self, from: data) { return mark }
        return spare ?? CloudMark()
    }

    func write() {
        CloudMark.spare = self
        guard let data = try? JSONEncoder().encode(self) else { return }
        #if targetEnvironment(simulator)
        if let path = ProcessInfo.processInfo.environment["RW_CLOUD"] { try? data.write(to: URL(fileURLWithPath: path + ".mark")) }
        #else
        if SecItemUpdate(CloudMark.place as CFDictionary, [kSecValueData as String: data] as CFDictionary) == errSecItemNotFound {
            var item = CloudMark.place
            item[kSecValueData as String] = data
            item[kSecAttrAccessible as String] = kSecAttrAccessibleAfterFirstUnlockThisDeviceOnly
            SecItemAdd(item as CFDictionary, nil)
        }
        #endif
    }
}
