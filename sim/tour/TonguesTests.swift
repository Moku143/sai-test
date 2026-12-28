import WebKit
import XCTest
@testable import App

/// Every screen in every language on the virtual iPhone, with the phone's own letters: a picture of each, and what is cut or left in Korean.
@MainActor
final class TonguesTests: XCTestCase {
    func view() async throws -> WKWebView {
        for _ in 0..<90 {
            for case let scene as UIWindowScene in UIApplication.shared.connectedScenes {
                for window in scene.windows { if let main = window.rootViewController as? MainViewController, let view = main.webView { return view } }
            }
            try await Task.sleep(nanoseconds: 1_000_000_000)
        }
        throw XCTSkip("no page")
    }

    // (the plain Objective-C call: the Swift one of the iOS 26 SDK sits in a library that iOS 18 has not)
    func js(_ view: WKWebView, _ code: String) async throws -> Any? {
        try await withCheckedThrowingContinuation { (go: CheckedContinuation<Any?, Error>) in
            view.__callAsyncJavaScript(code, arguments: [:], inFrame: nil, in: .page) { said, wrong in
                if let wrong { go.resume(throwing: wrong) } else { go.resume(returning: said) }
            }
        }
    }

    func wait(_ view: WKWebView, _ test: String, _ seconds: Int = 60) async throws {
        for _ in 0..<(seconds * 2) {
            if let there = try? await js(view, "return !!(\(test))") as? Bool, there { return }
            try await Task.sleep(nanoseconds: 500_000_000)
        }
        print("TOUR never: \(test)")
    }

    func file(_ name: String, _ type: String) throws -> String { try String(contentsOf: XCTUnwrap(Bundle(for: Self.self).url(forResource: name, withExtension: type)), encoding: .utf8) }

    func testTongues() async throws {
        let tour = try file("tour", "js"), scen = try file("scen", "js")
        let list = try file("tongues", "txt").split(whereSeparator: \.isWhitespace).map(String.init)
        let view = try await view()
        let out = FileManager.default.urls(for: .documentDirectory, in: .userDomainMask)[0].appendingPathComponent("tour")
        // what the old library locked is opened by CryptoKit, and what CryptoKit locks opens again (BookScan.seal, src/v70.js)
        let sample = try file("lock", "json")
        try await wait(view, "document.readyState==='complete'&&window.RWLOCK&&RWLOCK.pub()")
        try await Task.sleep(nanoseconds: 1_500_000_000)
        _ = try? await js(view, "window.__old=1;localStorage.setItem('sai-dkey',JSON.parse(\(quoted(sample))).sk);setTimeout(()=>location.reload(),60);return 1")
        try await Task.sleep(nanoseconds: 2_500_000_000)
        try await wait(view, "!window.__old&&window.RWLOCK&&RWLOCK.pub()")
        let lock = try? await js(view, "const V=JSON.parse(\(quoted(sample))),say={app:!!SAI_APP,pub:RWLOCK.pub()===V.pub,lib:typeof window.RWC};try{say.old=(await RWLOCK.unseal(V.box,V.their,V.sh)).a==='옛 글'}catch(e){say.old=String(e)}try{const m=await RWLOCK.seal({b:'새 글'},V.pub,V.sh);say.own=(await RWLOCK.unseal(m,V.pub,V.sh)).b==='새 글'}catch(e){say.own=String(e)}try{await RWLOCK.unseal(V.box,V.their,{...V.sh,pair:'zz'});say.bad='opened'}catch(e){say.bad='refused'}return JSON.stringify(say)") as? String
        print("TOUR LOCK \(lock ?? "nothing")")
        for tongue in list {
            let place = out.appendingPathComponent(tongue)
            try FileManager.default.createDirectory(at: place, withIntermediateDirectories: true)
            for part in ["first", "main"] {
                let keep = part == "first" ? "" : "const s=localStorage;s.setItem('sai-consent',JSON.stringify({v:3,lang:'\(tongue)',at:new Date().toISOString()}));for(const k of ['sai-tutorial-v1','sai-tutorial-v2','sai-guide-spine','sai-guide-cover','sai-hint-v4'])s.setItem(k,'1');s.setItem('sai-shelf-saved',JSON.stringify([{style:'oak',base:true,tint:{},name:'오크'}]));s.setItem('rw-shelf149','1');"
                _ = try? await js(view, "window.__old=1;localStorage.clear();localStorage.setItem('sai-lang','\(tongue)');localStorage.setItem('rw-theme','light');\(keep)for(const d of await indexedDB.databases())indexedDB.deleteDatabase(d.name);setTimeout(()=>location.reload(),60);return 1")
                try await Task.sleep(nanoseconds: 2_500_000_000)
                try await wait(view, part == "first" ? "!window.__old&&document.querySelector('.obp-start .obp-go')" : "!window.__old&&window.RWREADY===true&&document.querySelector('#navAdd')")
                try await Task.sleep(nanoseconds: 1_200_000_000)
                _ = try? await js(view, "(0,eval)(arguments0);return 1".replacingOccurrences(of: "arguments0", with: quoted(scen)))
                _ = try? await js(view, "(0,eval)(\(quoted(tour)));return 1")
                let count = (try? await js(view, "return __tour.\(part).length") as? Int) ?? 0
                if count == 0 { print("TOUR \(tongue) \(part) no steps") }
                for index in 0..<count {
                    guard let said = try? await js(view, "return await __tour.step('\(part)',\(index))") as? String,
                          let told = try? JSONSerialization.jsonObject(with: Data(said.utf8)) as? [String: Any] else { print("TOUR \(tongue) \(part) \(index) broke"); continue }
                    let name = told["n"] as? String ?? "\(index)"
                    for line in told["lines"] as? [String] ?? [] { print("TOUR \(tongue)\t\(name)\t\(line)") }
                    if index == count - 1 { print("TOUR \(tongue)\tMISS \(part)\t\((told["miss"] as? [String] ?? []).prefix(30).joined(separator: " | "))") }
                    let shot = WKSnapshotConfiguration()
                    shot.snapshotWidth = NSNumber(value: Double(view.bounds.width))
                    if let image = try? await view.takeSnapshot(configuration: shot) {
                        try? image.jpegData(compressionQuality: 0.62)?.write(to: place.appendingPathComponent(String(format: "%@%02d-%@.jpg", part == "first" ? "a" : "b", index, name)))
                    }
                }
            }
            print("TOUR \(tongue) done")
        }
    }

    func quoted(_ text: String) -> String { String(data: try! JSONEncoder().encode(text), encoding: .utf8)! }
}
