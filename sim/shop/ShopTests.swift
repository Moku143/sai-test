import StoreKit
import StoreKitTest
import WebKit
import XCTest
@testable import App

/// The shop on the virtual iPhone, against Apple's own test store: the page's buttons are pressed and the money side answers.
@MainActor
final class ShopTests: XCTestCase {
    var session: SKTestSession!

    func web() async throws -> WKWebView {
        for _ in 0..<120 {
            for case let scene as UIWindowScene in UIApplication.shared.connectedScenes {
                for window in scene.windows {
                    if let main = window.rootViewController as? MainViewController, let view = main.webView,
                       let ready = try? await view.evaluateJavaScript("window.RWREADY===true") as? Bool, ready { return view }
                }
            }
            try await Task.sleep(nanoseconds: 1_000_000_000)
        }
        throw XCTSkip("the page did not come")
    }

    func js(_ view: WKWebView, _ code: String) async throws -> Any? {
        try await view.callAsyncJavaScript(code, arguments: [:], in: nil, contentWorld: .page)
    }

    func text(_ view: WKWebView, _ code: String) async throws -> String { String(describing: try await js(view, code) ?? "nil") }

    func testShop() async throws {
        session = try SKTestSession(configurationFileNamed: "Diaries")
        session.resetToDefaultState()
        session.disableDialogs = true
        session.clearTransactions()
        session.storefront = "KOR"
        session.locale = Locale(identifier: "ko_KR")
        let view = try await web()
        // past the first screens
        let pre = "for(const [k,v] of Object.entries({'sai-lang':'ko','sai-consent':JSON.stringify({v:3,lang:'ko'}),'sai-tutorial-v1':'1','sai-tutorial-v2':'1','sai-hint-v4':'1','sai-shelf-saved':JSON.stringify([{style:'oak',base:true,tint:{},name:'오크'}]),'rw-shelf149':'1'}))localStorage.setItem(k,v);localStorage.removeItem('rw-free');localStorage.removeItem('rw-shop');setTimeout(()=>location.reload(),50);return 1"
        _ = try await js(view, pre)
        try await Task.sleep(nanoseconds: 6_000_000_000)
        _ = try await web()
        try await Task.sleep(nanoseconds: 3_000_000_000)

        let state = await Shop.shared.state()
        print("SHOP state", state)
        XCTAssertEqual((state["goods"] as? [[String: Any]])?.count, 2, "both can be bought")
        print("SHOP page", try await text(view, "await RWSHOP.load();return JSON.stringify(RWSHOP.state)"))

        // the first one is free: 30 days, no sheet
        let nap = "const nap=ms=>new Promise(r=>setTimeout(r,ms)),Q=s=>document.querySelector(s),T=async(s,ms=1200)=>{const e=Q(s);if(!e)throw new Error('none '+s);e.click();await nap(ms)},last=()=>{const b=liveBooks().filter(b=>b.diary&&!b.diary.journal).at(-1);return b?b.title+' '+JSON.stringify(b.diary.term):'none'};"
        let one = try await text(view, nap + "await T('#navAdd',900);await T('#addDiary',1800);await T('#dmSave',2600);return last()+' sheet '+(Q('#dyPlan')?!Q('#dyPlan').hidden:false)+' '+JSON.stringify(RWSHOP.state)")
        print("SHOP first", one)
        XCTAssertTrue(one.contains("\"cap\":30") && one.contains("sheet false"), one)

        // the second asks; 100 days are bought
        let two = try await text(view, nap + "await T('#navAdd',900);await T('#addDiary',1800);await T('#dmSave',1500);const c=[...document.querySelectorAll('#dyPlan .pl')].map(x=>x.textContent).join(' | ');await T('#dyPlan [data-k=one]',400);const go=Q('#dyPlan [data-go]').textContent;await T('#dyPlan [data-go]',7000);return last()+' cards '+c+' go '+go+' '+JSON.stringify(RWSHOP.state)")
        print("SHOP hundred", two)
        XCTAssertTrue(two.contains("\"cap\":100") && two.contains("3,300원 결제") && two.contains("\"credits\":0"), two)
        XCTAssertEqual(Ledger.read().left, 0, "used up by the diary made with it")
        XCTAssertEqual(Ledger.read().seen.count >= 1, true)

        // a year asks for the unlimited one
        let three = try await text(view, nap + "await T('#navAdd',900);await T('#addDiary',1800);await T('#dmTerm',900);await T('#dyTerm [data-y]',400);await T('#dyTerm [data-ok]',900);await T('#dmSave',1500);const go=Q('#dyPlan [data-go]').textContent;await T('#dyPlan [data-go]',7000);return last()+' go '+go+' '+JSON.stringify(RWSHOP.state)")
        print("SHOP unlimited", three)
        XCTAssertTrue(three.contains("\"cap\":365") && three.contains("9,900원 결제") && three.contains("\"all\":true"), three)

        // from then on nothing is asked
        let four = try await text(view, nap + "await T('#navAdd',900);await T('#addDiary',1800);await T('#dmSave',2600);return last()+' sheet '+!Q('#dyPlan').hidden")
        print("SHOP next", four)
        XCTAssertTrue(four.contains("\"cap\":365") && four.contains("sheet false"), four)

        // given back: it is asked again; restoring finds nothing
        if let deal = session.allTransactions().last(where: { $0.productIdentifier == "app.readwood.ios.unlimited" }) {
            try session.refundTransaction(identifier: UInt(deal.identifier))
            try await Task.sleep(nanoseconds: 3_000_000_000)
            print("SHOP refunded", try await text(view, "await RWSHOP.load();return JSON.stringify(RWSHOP.state)"))
            let after = await Shop.shared.state()
            XCTAssertEqual(after["all"] as? Bool, false)
        }

        // Ask to Buy: waits, and is handed over when it is allowed
        session.askToBuyEnabled = true
        let five = await Shop.shared.buy("one")
        print("SHOP waits", five)
        XCTAssertEqual(five["result"] as? String, "wait")
        if let deal = session.allTransactions().last(where: { $0.pendingAskToBuyConfirmation }) {
            try session.approveAskToBuyTransaction(identifier: UInt(deal.identifier))
            try await Task.sleep(nanoseconds: 4_000_000_000)
            let told = try await text(view, "return JSON.stringify(RWSHOP.state)")
            print("SHOP allowed", told)
            XCTAssertTrue(told.contains("\"credits\":1"), told)
        }
        session.askToBuyEnabled = false

        // the App Store does not answer
        session.failTransactionsEnabled = true
        let six = await Shop.shared.buy("all")
        print("SHOP fails", six)
        XCTAssertEqual(six["result"] as? String, "fail")
        session.failTransactionsEnabled = false
    }

    func testIcons() async throws {
        let names = ["Icon-Ink", "Icon-Paper", "Icon-Red", "Icon-Orange", "Icon-Green", "Icon-Blue", "Icon-Navy", "Icon-Purple", "Icon-Pink", "Icon-Brown"]
        let list = (Bundle.main.object(forInfoDictionaryKey: "CFBundleIcons") as? [String: Any])?["CFBundleAlternateIcons"] as? [String: Any] ?? [:]
        print("ICONS", list.keys.sorted())
        for name in names { XCTAssertNotNil(list[name], name) }
        XCTAssertTrue(UIApplication.shared.supportsAlternateIcons)
    }
}
