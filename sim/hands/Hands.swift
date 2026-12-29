import XCTest

/// LAB: real fingers and the phone's own keyboard, on the app that is already open. What to do comes in DO, one thing after another, with ; between them:
///   tap x y · hold x y seconds · drag x y x y points-a-second hold · keys ㅎㅏㄴ (_ space, / return, < delete) · wait seconds · snap name · labels
final class Hands: XCTestCase {
    let app = XCUIApplication(bundleIdentifier: "app.readwood.ios")
    var out: String { ProcessInfo.processInfo.environment["OUT"] ?? NSTemporaryDirectory() }

    func note(_ text: String) {
        let path = out + "/hands.txt"
        let old = (try? String(contentsOfFile: path, encoding: .utf8)) ?? ""
        try? (old + text + "\n").write(toFile: path, atomically: true, encoding: .utf8)
        print("HANDS " + text)
    }

    func at(_ x: CGFloat, _ y: CGFloat) -> XCUICoordinate {
        app.coordinate(withNormalizedOffset: .zero).withOffset(CGVector(dx: x, dy: y))
    }

    func press(_ c: Character) {
        let names: [Character: [String]] = ["_": ["space", "스페이스", "간격"], "/": ["Return", "return", "줄바꿈", "줄바꾸기", "리턴"], "<": ["delete", "삭제", "Delete"]]
        for name in names[c] ?? [String(c)] {
            for kind in [app.keyboards.keys, app.keyboards.buttons] {
                let k = kind[name].firstMatch
                if k.exists && k.isHittable { k.tap(); return }
            }
        }
        // where that key is on the keyboard of two sets of letters
        let rows = ["ㅂㅈㄷㄱㅅㅛㅕㅑㅐㅔ", "ㅁㄴㅇㄹㅎㅗㅓㅏㅣ", "ㅋㅌㅊㅍㅠㅜㅡ"], box = app.keyboards.firstMatch.frame, w = box.width / 10
        for (r, row) in rows.enumerated() {
            if let i = row.firstIndex(of: c) {
                let n = CGFloat(row.distance(from: row.startIndex, to: i)), lead = (10 - CGFloat(row.count)) / 2
                note("by place \(c)")
                at(box.minX + (lead + n + 0.5) * w, box.maxY - 236 + CGFloat(r) * 54).tap()
                return
            }
        }
        note("no key for \(c)")
    }

    func testDo() throws {
        continueAfterFailure = true
        app.activate()
        for line in (ProcessInfo.processInfo.environment["DO"] ?? "").split(separator: ";") {
            let w = line.split(separator: " ").map(String.init)
            guard let what = w.first else { continue }
            func n(_ i: Int) -> CGFloat { i < w.count ? CGFloat(Double(w[i]) ?? 0) : 0 }
            switch what {
            case "tap": at(n(1), n(2)).tap()
            case "hold": at(n(1), n(2)).press(forDuration: TimeInterval(n(3)))
            case "drag": at(n(1), n(2)).press(forDuration: 0.02, thenDragTo: at(n(3), n(4)), withVelocity: XCUIGestureVelocity(n(5)), thenHoldForDuration: TimeInterval(n(6)))
            case "keys": for c in w[1] { press(c) }
            case "wait": Thread.sleep(forTimeInterval: TimeInterval(n(1)))
            case "snap":
                let d = XCUIScreen.main.screenshot().image.jpegData(compressionQuality: 0.85)
                do { try d?.write(to: URL(fileURLWithPath: out + "/" + w[1] + ".jpg")) } catch { note("snap \(error)") }
            case "labels":
                note("keyboard \(app.keyboards.firstMatch.exists ? "\(app.keyboards.firstMatch.frame)" : "none")")
                note("keys " + app.keyboards.keys.allElementsBoundByIndex.map { $0.label }.joined(separator: "|"))
                note("buttons " + app.keyboards.buttons.allElementsBoundByIndex.map { $0.label }.joined(separator: "|"))
            case "seen":
                note("buttons on the screen " + app.buttons.allElementsBoundByIndex.prefix(60).map { "\($0.label)@\(Int($0.frame.midX)),\(Int($0.frame.midY))" }.joined(separator: "|"))
            default: note("what is \(what)?")
            }
            note("did \(line)")
        }
    }
}
