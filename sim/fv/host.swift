import WebKit
import CoreText
// the page of index.html in the Mac's own WebKit, and what CoreText says to each file
let dir = CommandLine.arguments[1]
for name in try! FileManager.default.contentsOfDirectory(atPath: dir).sorted() where name.hasSuffix(".ttf") || name.hasSuffix(".woff2") || name.hasSuffix(".woff") {
    let data = try! Data(contentsOf: URL(fileURLWithPath: dir + "/" + name))
    let list = CTFontManagerCreateFontDescriptorsFromData(data as CFData) as! [CTFontDescriptor]
    var glyphs = [CGGlyph](repeating: 0, count: 3); let text = Array("가나다".utf16)
    if let first = list.first { let f = CTFontCreateWithFontDescriptor(first, 20, nil); CTFontGetGlyphsForCharacters(f, text, &glyphs, 3) }
    print("CORETEXT \(name) descriptors \(list.count) glyphs \(glyphs)")
}
let app = NSApplication.shared
let view = WKWebView(frame: .init(x: 0, y: 0, width: 400, height: 600))
view.load(URLRequest(url: URL(string: "http://127.0.0.1:8765/index.html?host")!))
Timer.scheduledTimer(withTimeInterval: 60, repeats: false) { _ in exit(0) }
app.run()
