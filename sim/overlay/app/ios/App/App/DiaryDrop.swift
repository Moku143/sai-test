import UIKit
import WebKit
import Network
import CryptoKit
import LinkPresentation

// A diary goes straight from one phone to the one beside it, and onto its shelf.
//
// A file sent with AirDrop always lands in Files first; Apple made it so with iOS 17 and no app can change that. A link opens
// the app it belongs to. So AirDrop carries only a short link: the name under which the sending phone can be found just now,
// and a key made for this one time. The app that the link opens fetches the diary from the sending phone itself (over the
// Wi-Fi both are on, or directly from phone to phone), every piece of it sealed with that key. There is no server in between,
// and whoever does not have the link can read nothing.

// MARK: - the link

struct DropTicket: Equatable {
    static let scheme = "chaekilgi"
    let name: String
    let key: Data

    init() {
        let letters = Array("0123456789abcdefghjkmnpqrstvwxyz")
        name = String((0..<16).map { _ in letters.randomElement()! })
        key = SymmetricKey(size: .bits256).withUnsafeBytes { Data($0) }
    }

    // chaekilgi://diary/<name>?k=<key>
    init?(_ url: URL) {
        guard url.scheme?.lowercased() == DropTicket.scheme, url.host?.lowercased() == "diary",
              let parts = URLComponents(url: url, resolvingAgainstBaseURL: false),
              let text = parts.queryItems?.first(where: { $0.name == "k" })?.value,
              let bytes = Data(base64Encoded: DropTicket.whole(text)), bytes.count == 32 else { return nil }
        let word = url.lastPathComponent
        guard word.count == 16, word.allSatisfy({ $0.isASCII && ($0.isLetter || $0.isNumber) }) else { return nil }
        name = word
        key = bytes
    }

    private var text: String {
        key.base64EncodedString().replacingOccurrences(of: "+", with: "-")
            .replacingOccurrences(of: "/", with: "_").replacingOccurrences(of: "=", with: "")
    }

    var url: URL { URL(string: "\(DropTicket.scheme)://diary/\(name)?k=\(text)")! }

    // The same by way of a web page that does nothing but open the app (open/index.html in the repository). What stands after
    // the # stays on the phone; the web server never gets to see it.
    var page: URL { URL(string: "https://moku143.github.io/sai-test/open/#\(name).\(text)")! }

    private static func whole(_ text: String) -> String {
        let plain = text.replacingOccurrences(of: "-", with: "+").replacingOccurrences(of: "_", with: "/")
        return plain + String(repeating: "=", count: (4 - plain.count % 4) % 4)
    }
}

// MARK: - what goes over the line

// Every piece is sealed by itself. Its number and the side it comes from are sealed in with it, so that none can be left out,
// swapped or played back.
struct DropSeal {
    private let key: SymmetricKey

    init(_ ticket: DropTicket) { key = SymmetricKey(data: ticket.key) }

    private func mark(_ side: String, _ number: Int) -> Data { Data("chaekilgi-1|\(side)|\(number)".utf8) }

    func close(_ piece: Data, _ side: String, _ number: Int) -> Data? {
        guard let box = try? AES.GCM.seal(piece, using: key, authenticating: mark(side, number)) else { return nil }
        return box.combined
    }

    func open(_ piece: Data?, _ side: String, _ number: Int) -> Data? {
        guard let piece = piece, let box = try? AES.GCM.SealedBox(combined: piece) else { return nil }
        return try? AES.GCM.open(box, using: key, authenticating: mark(side, number))
    }
}

enum DropNet {
    static let service = "_chaekilgi._tcp"
    static let piece = 256 * 1024
    static let most = 80 * 1024 * 1024

    static func parameters() -> NWParameters {
        let tcp = NWProtocolTCP.Options()
        tcp.noDelay = true
        tcp.enableKeepalive = true
        tcp.keepaliveIdle = 4
        tcp.keepaliveInterval = 2
        tcp.keepaliveCount = 4
        tcp.connectionTimeout = 10
        let all = NWParameters(tls: nil, tcp: tcp)
        all.includePeerToPeer = true
        return all
    }

    // The owner of the phone has said no to "local network" for this app, or has not answered yet (kDNSServiceErr_PolicyDenied).
    static func barred(_ error: NWError) -> Bool {
        if case .dns(let code) = error { return code == -65570 }
        return false
    }
}

private extension NWConnection {
    func put(_ piece: Data, then: @escaping (Bool) -> Void) {
        var size = UInt32(piece.count).bigEndian
        var out = Data(bytes: &size, count: 4)
        out.append(piece)
        send(content: out, completion: .contentProcessed { error in then(error == nil) })
    }

    func take(most: Int, then: @escaping (Data?) -> Void) {
        receive(minimumIncompleteLength: 4, maximumLength: 4) { head, _, _, _ in
            guard let head = head, head.count == 4 else { then(nil); return }
            let size = head.reduce(0) { ($0 << 8) | Int($1) }
            guard size > 0, size <= most else { then(nil); return }
            self.receive(minimumIncompleteLength: size, maximumLength: size) { body, _, _, _ in
                then(body?.count == size ? body : nil)
            }
        }
    }
}

// MARK: - the phone that sends

final class DropSender {
    enum Word { case ready, barred, going(Double), waiting, done }

    let ticket: DropTicket
    var tell: (Word) -> Void = { _ in }

    private let line = DispatchQueue(label: "chaekilgi.drop.send")
    private let file: URL
    private let size: Int
    private let head: Data
    private let seal: DropSeal
    private var listener: NWListener?
    private var guests: [NWConnection] = []
    private var known = false
    private var ended = false

    init?(file: URL, title: String, from: String, face: String) {
        let facts = try? FileManager.default.attributesOfItem(atPath: file.path)
        guard let size = (facts?[.size] as? NSNumber)?.intValue, size > 0, size <= DropNet.most,
              let head = try? JSONSerialization.data(withJSONObject: ["title": title, "from": from, "size": size, "face": face] as [String: Any]) else {
            return nil
        }
        let ticket = DropTicket()
        self.ticket = ticket
        self.file = file
        self.size = size
        self.head = head
        self.seal = DropSeal(ticket)
    }

    func start() { line.async { self.listen() } }

    // After the phone has asked its owner, or after the app has been away: stand there again under the same name.
    func renew(_ always: Bool) {
        line.async {
            guard !self.ended, always || !self.known else { return }
            self.listener?.cancel()
            self.listen()
        }
    }

    func stop() {
        line.async {
            self.ended = true
            self.listener?.cancel()
            self.listener = nil
            self.guests.forEach { $0.cancel() }
            self.guests = []
        }
    }

    private func listen() {
        guard !ended else { return }
        known = false
        guard let door = try? NWListener(using: DropNet.parameters()) else {
            line.asyncAfter(deadline: .now() + 1) { self.listen() }
            return
        }
        door.service = NWListener.Service(name: ticket.name, type: DropNet.service)
        door.serviceRegistrationUpdateHandler = { [weak self, weak door] change in
            guard let self = self, door === self.listener, case .add = change, !self.known else { return }
            self.known = true
            self.tell(.ready)
        }
        door.stateUpdateHandler = { [weak self, weak door] state in
            guard let self = self, door === self.listener else { return }
            switch state {
            case .waiting(let error):
                if DropNet.barred(error) { self.tell(.barred) }
            case .failed(let error):
                self.known = false
                if DropNet.barred(error) { self.tell(.barred) } else { self.line.asyncAfter(deadline: .now() + 1) { self.renew(false) } }
            default:
                break
            }
        }
        door.newConnectionHandler = { [weak self] guest in self?.serve(guest) }
        listener = door
        door.start(queue: line)
    }

    private func leave(_ guest: NWConnection) {
        guest.cancel()
        guard guests.contains(where: { $0 === guest }) else { return }
        guests.removeAll { $0 === guest }
        if !ended, guests.isEmpty { tell(.waiting) }
    }

    private func serve(_ guest: NWConnection) {
        guard !ended, guests.count < 4 else { guest.cancel(); return }
        guests.append(guest)
        guest.stateUpdateHandler = { [weak self, weak guest] state in
            guard let self = self, let guest = guest else { return }
            if case .failed = state { self.leave(guest) }
        }
        guest.start(queue: line)
        // The guest speaks first, with a word that only the holder of the link can write.
        guest.take(most: 1024) { [weak self] word in
            guard let self = self else { return }
            guard self.seal.open(word, "guest", 0) != nil, let hello = self.seal.close(self.head, "host", 0),
                  let reader = try? FileHandle(forReadingFrom: self.file) else { self.leave(guest); return }
            guest.put(hello) { ok in
                if ok { self.pour(reader, to: guest, sent: 0, number: 1) } else { self.leave(guest) }
            }
        }
    }

    private func pour(_ reader: FileHandle, to guest: NWConnection, sent: Int, number: Int) {
        guard !ended else { return }
        guard let part = try? reader.read(upToCount: DropNet.piece), !part.isEmpty else {
            try? reader.close()
            // It has arrived when the other side says so, not when the last piece has left.
            guest.take(most: 1024) { [weak self] word in
                guard let self = self else { return }
                guard sent == self.size, self.seal.open(word, "guest", 1) != nil else { self.leave(guest); return }
                self.ended = true
                self.listener?.cancel()
                self.listener = nil
                self.tell(.done)
                self.line.asyncAfter(deadline: .now() + 1) { self.guests.forEach { $0.cancel() }; self.guests = [] }
            }
            return
        }
        guard let sealed = seal.close(part, "host", number) else { leave(guest); return }
        guest.put(sealed) { [weak self] ok in
            guard let self = self else { return }
            guard ok else { self.leave(guest); return }
            let now = sent + part.count
            self.tell(.going(min(1, Double(now) / Double(self.size))))
            self.pour(reader, to: guest, sent: now, number: number + 1)
        }
    }
}

// MARK: - the phone that fetches

final class DropFetcher {
    enum Word { case barred, open, named(title: String, from: String, face: String), coming(Double), broke, done(URL) }

    let ticket: DropTicket
    var tell: (Word) -> Void = { _ in }

    private let line = DispatchQueue(label: "chaekilgi.drop.fetch")
    private let seal: DropSeal
    private let file: URL
    private var browser: NWBrowser?
    private var host: NWConnection?
    private var place: NWEndpoint?
    private var writer: FileHandle?
    private var size = 0
    private var ended = false

    init(_ ticket: DropTicket) {
        self.ticket = ticket
        seal = DropSeal(ticket)
        file = FileManager.default.temporaryDirectory.appendingPathComponent(UUID().uuidString).appendingPathExtension("saidiary")
    }

    func start() { line.async { self.look() } }

    func renew(_ always: Bool) {
        line.async {
            guard !self.ended, always || self.place == nil else { return }
            self.drop()
            self.look()
        }
    }

    func stop() {
        line.async {
            guard !self.ended else { return }
            self.ended = true
            self.browser?.cancel()
            self.browser = nil
            self.drop()
            try? FileManager.default.removeItem(at: self.file)
        }
    }

    private func drop() {
        host?.cancel()
        host = nil
        try? writer?.close()
        writer = nil
    }

    private func look() {
        guard !ended else { return }
        browser?.cancel()
        place = nil
        let net = NWParameters()
        net.includePeerToPeer = true
        let eye = NWBrowser(for: .bonjour(type: DropNet.service, domain: nil), using: net)
        eye.stateUpdateHandler = { [weak self, weak eye] state in
            guard let self = self, eye === self.browser else { return }
            switch state {
            case .ready:
                self.tell(.open)
            case .waiting(let error):
                if DropNet.barred(error) { self.tell(.barred) }
            case .failed(let error):
                if DropNet.barred(error) { self.tell(.barred) } else { self.line.asyncAfter(deadline: .now() + 1) { self.look() } }
            default:
                break
            }
        }
        eye.browseResultsChangedHandler = { [weak self, weak eye] seen, _ in
            guard let self = self, eye === self.browser else { return }
            for one in seen {
                if case .service(let name, _, _, _) = one.endpoint, name == self.ticket.name {
                    self.place = one.endpoint
                    self.visit()
                    return
                }
            }
            self.place = nil
        }
        browser = eye
        eye.start(queue: line)
    }

    private func again(_ call: NWConnection) {
        guard host === call else { return }
        drop()
        tell(.broke)
        line.asyncAfter(deadline: .now() + 0.8) { self.visit() }
    }

    private func visit() {
        guard !ended, host == nil, let place = place else { return }
        let call = NWConnection(to: place, using: DropNet.parameters())
        host = call
        call.stateUpdateHandler = { [weak self, weak call] state in
            guard let self = self, let call = call, self.host === call else { return }
            switch state {
            case .ready:
                self.greet(call)
            case .waiting:
                // No way there yet; a new call finds one sooner than this one would.
                self.line.asyncAfter(deadline: .now() + 4) { if call.state != .ready { self.again(call) } }
            case .failed:
                self.again(call)
            default:
                break
            }
        }
        call.start(queue: line)
    }

    private func greet(_ call: NWConnection) {
        guard let hello = seal.close(Data("hello".utf8), "guest", 0) else { return }
        call.put(hello) { _ in }
        call.take(most: 64 * 1024) { [weak self] piece in
            guard let self = self, self.host === call else { return }
            guard let head = self.seal.open(piece, "host", 0),
                  let facts = (try? JSONSerialization.jsonObject(with: head)) as? [String: Any],
                  let size = (facts["size"] as? NSNumber)?.intValue, size > 0, size <= DropNet.most else { self.again(call); return }
            let title = String((facts["title"] as? String ?? "").prefix(60))
            let from = String((facts["from"] as? String ?? "").prefix(40))
            let face = facts["face"] as? String ?? ""
            self.size = size
            FileManager.default.createFile(atPath: self.file.path, contents: nil)
            guard let pen = try? FileHandle(forWritingTo: self.file) else { self.again(call); return }
            self.writer = pen
            self.tell(.named(title: title, from: from, face: face))
            self.gather(call, got: 0, number: 1)
        }
    }

    private func gather(_ call: NWConnection, got: Int, number: Int) {
        call.take(most: DropNet.piece + 1024) { [weak self] piece in
            guard let self = self, !self.ended, self.host === call else { return }
            guard let part = self.seal.open(piece, "host", number), got + part.count <= self.size,
                  let pen = self.writer, (try? pen.write(contentsOf: part)) != nil else { self.again(call); return }
            let now = got + part.count
            self.tell(.coming(Double(now) / Double(self.size)))
            guard now == self.size else { self.gather(call, got: now, number: number + 1); return }
            try? pen.close()
            self.writer = nil
            self.ended = true
            self.browser?.cancel()
            self.browser = nil
            // The other phone is told that all of it is here; then the line may go.
            let thanks = self.seal.close(Data("thanks".utf8), "guest", 1) ?? Data([0])
            call.put(thanks) { _ in
                self.line.asyncAfter(deadline: .now() + 1.5) { call.cancel(); self.host = nil }
            }
            self.tell(.done(self.file))
        }
    }
}

// MARK: - both sides, as the page sees them

// The link as AirDrop gets it, with the name of the diary over it.
final class DropItem: NSObject, UIActivityItemSource {
    private let url: URL
    private let title: String

    init(_ url: URL, _ title: String) {
        self.url = url
        self.title = title
    }

    func activityViewControllerPlaceholderItem(_ controller: UIActivityViewController) -> Any { url }

    func activityViewController(_ controller: UIActivityViewController, itemForActivityType type: UIActivity.ActivityType?) -> Any? { url }

    func activityViewController(_ controller: UIActivityViewController, subjectForActivityType type: UIActivity.ActivityType?) -> String { title }

    func activityViewControllerLinkMetadata(_ controller: UIActivityViewController) -> LPLinkMetadata? {
        let facts = LPLinkMetadata()
        // (Under the name the sheet writes the address, which says nothing to anyone. A file's name can stand there instead.)
        facts.originalURL = URL(fileURLWithPath: say("옆에 있는 아이폰으로 바로", "Straight to the iPhone beside you", "近くのiPhoneへ直接"))
        facts.title = title
        let icons = (Bundle.main.infoDictionary?["CFBundleIcons"] as? [String: Any])?["CFBundlePrimaryIcon"] as? [String: Any]
        if let name = (icons?["CFBundleIconFiles"] as? [String])?.last, let icon = UIImage(named: name) {
            facts.iconProvider = NSItemProvider(object: icon)
        }
        return facts
    }
}

final class DiaryDrop: NSObject {
    static let shared = DiaryDrop()

    weak var web: WKWebView?
    private var sender: DropSender?
    private var sheet: UIActivityViewController?
    private var name = ""
    private var offered = false
    private var round = 0
    private var fetcher: DropFetcher?
    // How far a diary that is coming has got, for a page that was not there yet when it began.
    private var coming: [String: Any] = [:]
    private var known: [String: Any] = [:]

    private var clock: Timer?
    private var barred = false
    private var told = false
    private var barredFor = 0.0
    private var quiet = 0.0
    private var away = false

    private override init() {
        super.init()
        let bell = NotificationCenter.default
        bell.addObserver(self, selector: #selector(back), name: UIApplication.didBecomeActiveNotification, object: nil)
        bell.addObserver(self, selector: #selector(gone), name: UIApplication.didEnterBackgroundNotification, object: nil)
    }

    // MARK: what the page asks for

    private var letter: URL { FileManager.default.temporaryDirectory.appendingPathComponent("diary-to-send") }

    // The text of a diary comes over in parts (one with many photos is long).
    func write(_ text: String, first: Bool) -> Bool {
        let files = FileManager.default
        if first { hush() }
        if first || !files.fileExists(atPath: letter.path) { files.createFile(atPath: letter.path, contents: nil) }
        guard let pen = try? FileHandle(forWritingTo: letter) else { return false }
        defer { try? pen.close() }
        guard (try? pen.seekToEnd()) != nil, (try? pen.write(contentsOf: Data(text.utf8))) != nil else { return false }
        return true
    }

    func send(title: String, from: String, face: String) -> Bool {
        hush()
        // (its cover, very small, for the card on the other phone)
        guard let new = DropSender(file: letter, title: title, from: from, face: face.utf8.count < 40_000 ? face : "") else { return false }
        name = title
        offered = false
        round = 0
        sender = new
        new.tell = { [weak self, weak new] word in
            DispatchQueue.main.async {
                guard let self = self, let new = new, self.sender === new else { return }
                self.heard(word)
            }
        }
        watch()
        new.start()
        return true
    }

    // Asked for once more: if the first link did not open anything over there, the second one goes by way of the web page.
    // The answer says which of the two it is this time.
    func showAgain() -> Bool {
        guard sender != nil else { return false }
        round += 1
        offer()
        return round % 2 == 1
    }

    private func hush() {
        sender?.stop()
        sender = nil
        sheet?.dismiss(animated: true)
        sheet = nil
    }

    func stopSending() {
        hush()
        try? FileManager.default.removeItem(at: letter)
        rest()
    }

    func fetch(_ ticket: DropTicket) {
        if let now = fetcher, now.ticket == ticket { return }
        fetcher?.stop()
        let new = DropFetcher(ticket)
        fetcher = new
        new.tell = { [weak self, weak new] word in
            DispatchQueue.main.async {
                guard let self = self, let new = new, self.fetcher === new else { return }
                self.heard(word)
            }
        }
        say(["side": "get", "is": "look"])
        watch()
        new.start()
    }

    func fetchAgain() {
        guard let old = fetcher else { return }
        let ticket = old.ticket
        old.stop()
        fetcher = nil
        fetch(ticket)
    }

    func stopFetching() {
        fetcher?.stop()
        fetcher = nil
        coming = [:]
        rest()
    }

    func state() -> [String: Any] { coming }

    // MARK: what the line says

    private func heard(_ word: DropSender.Word) {
        switch word {
        case .barred:
            bar()
        case .ready:
            barred = false
            say(["side": "send", "is": "ready"])
            if !offered { offer() }
        case .waiting:
            say(["side": "send", "is": "wait"])
        case .going(let part):
            quiet = 0
            // The other phone is here: the share sheet has done its work.
            if let open = sheet { sheet = nil; open.dismiss(animated: true) }
            say(["side": "send", "is": "go", "part": part])
        case .done:
            if let open = sheet { sheet = nil; open.dismiss(animated: true) }
            say(["side": "send", "is": "done"])
            sender = nil
            try? FileManager.default.removeItem(at: letter)
            rest()
        }
    }

    private func heard(_ word: DropFetcher.Word) {
        switch word {
        case .barred:
            bar()
        case .open:
            barred = false
            if told { told = false; say(["side": "get", "is": "look"]) }
        case .broke:
            say(["side": "get", "is": "look"])
        case .named(let title, let from, let face):
            quiet = 0
            known = ["title": title, "from": from]
            say(["side": "get", "is": "go", "title": title, "from": from, "face": face, "part": 0])
        case .coming(let part):
            quiet = 0
            var now = known
            now["side"] = "get"
            now["is"] = "go"
            now["part"] = part
            say(now)
        case .done(let file):
            say(["side": "get", "is": "done"])
            coming = [:]
            fetcher = nil
            rest()
            // From here it goes the way of a diary that was opened as a file (SceneDelegate.swift, src/v97.js).
            DiaryMail.take([file]) { [weak self] in
                try? FileManager.default.removeItem(at: file)
                self?.web?.evaluateJavaScript("window.RWMAIL&&window.RWMAIL()", completionHandler: nil)
            }
        }
    }

    private func bar() {
        if !barred { barredFor = 0 }
        barred = true
    }

    private func say(_ what: [String: Any]) {
        if what["side"] as? String == "get" {
            // (the cover is said once; a page that comes later wants it, too)
            let face = what["is"] as? String == "go" ? coming["face"] : nil
            coming = what
            if coming["face"] == nil, let face = face { coming["face"] = face }
        }
        guard let data = try? JSONSerialization.data(withJSONObject: what), let text = String(data: data, encoding: .utf8) else { return }
        web?.evaluateJavaScript("window.RWDROP&&window.RWDROP(\(text))", completionHandler: nil)
    }

    // MARK: the share sheet

    private func offer() {
        guard let sender = sender, var top = web?.window?.rootViewController else { return }
        while let over = top.presentedViewController, !over.isBeingDismissed { top = over }
        if top is UIActivityViewController { return }
        offered = true
        #if DEBUG
        print("DROP \(sender.ticket.url.absoluteString)")
        #endif
        let link = round % 2 == 0 ? sender.ticket.url : sender.ticket.page
        let new = UIActivityViewController(activityItems: [DropItem(link, name)], applicationActivities: nil)
        // The link is good for the phone beside this one and for nothing else.
        var others: [UIActivity.ActivityType] = [.message, .mail, .print, .copyToPasteboard, .assignToContact, .saveToCameraRoll,
            .addToReadingList, .openInIBooks, .markupAsPDF, .postToFacebook, .postToTwitter, .postToWeibo, .postToFlickr,
            .postToVimeo, .postToTencentWeibo]
        if #available(iOS 15.4, *) { others.append(.sharePlay) }
        if #available(iOS 16.0, *) { others += [.collaborationInviteWithLink, .collaborationCopyLink] }
        if #available(iOS 16.4, *) { others.append(.addToHomeScreen) }
        new.excludedActivityTypes = others
        new.popoverPresentationController?.sourceView = top.view
        new.popoverPresentationController?.sourceRect = CGRect(x: top.view.bounds.midX, y: top.view.bounds.maxY - 60, width: 1, height: 1)
        new.completionWithItemsHandler = { [weak self, weak new] type, sent, _, _ in
            guard let self = self else { return }
            if self.sheet === new { self.sheet = nil }
            guard self.sender != nil else { return }
            self.say(["side": "send", "is": "closed", "sent": sent, "air": type == .airDrop])
        }
        sheet = new
        top.present(new, animated: true)
    }

    // MARK: time

    // Time counts only while the app is in front: the phone may be asking its owner whether the app may use the local network.
    private func watch() {
        barred = false
        told = false
        quiet = 0
        UIApplication.shared.isIdleTimerDisabled = true
        guard clock == nil else { return }
        let new = Timer(timeInterval: 0.5, repeats: true) { [weak self] _ in self?.tick() }
        RunLoop.main.add(new, forMode: .common)
        clock = new
    }

    private func rest() {
        guard sender == nil, fetcher == nil else { return }
        clock?.invalidate()
        clock = nil
        UIApplication.shared.isIdleTimerDisabled = false
    }

    private func tick() {
        guard UIApplication.shared.applicationState == .active else { return }
        quiet += 0.5
        if barred { barredFor += 0.5 }
        if barred, barredFor >= 2 {
            barred = false
            told = true
            if sender != nil { say(["side": "send", "is": "barred"]) }
            if fetcher != nil { say(["side": "get", "is": "barred"]) }
        }
        if quiet >= 40, let old = fetcher {
            old.stop()
            say(["side": "get", "is": "lost"])
            quiet = 0
            clock?.invalidate()
            clock = nil
            UIApplication.shared.isIdleTimerDisabled = false
        }
        if quiet >= 600, sender != nil {
            stopSending()
            say(["side": "send", "is": "lost"])
        }
    }

    @objc private func back() {
        quiet = 0
        barredFor = 0
        sender?.renew(away)
        fetcher?.renew(away)
        away = false
    }

    @objc private func gone() { away = true }
}
