import UIKit
import WebKit
// the smallest app that shows a page: what a WKWebView of an app that is not Apple's says to the fonts
class S: UIResponder, UIWindowSceneDelegate {}
@main class A: UIResponder, UIApplicationDelegate {
    var window: UIWindow?; let list = ["app.html?w=600", "index.html?mini", "app.html?w=5000", "index.html?again"]; var at = 0; var view: WKWebView!
    func application(_ a: UIApplication, didFinishLaunchingWithOptions o: [UIApplication.LaunchOptionsKey: Any]?) -> Bool {
        window = UIWindow(frame: UIScreen.main.bounds); let c = UIViewController(); view = WKWebView(frame: UIScreen.main.bounds); c.view = view; window!.rootViewController = c; window!.makeKeyAndVisible(); go()
        Timer.scheduledTimer(withTimeInterval: 60, repeats: true) { _ in self.at = (self.at + 1) % 4; self.go() }
        return true
    }
    func go() { view.load(URLRequest(url: URL(string: "http://127.0.0.1:8765/" + list[at])!)) }
}
