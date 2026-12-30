import Foundation
import Security
import StoreKit
import UIKit
import WebKit

/// What can be bought for the diaries. `one`: a diary of up to 100 days; it is used up when a diary is made with it. `all`: as many diaries
/// as one likes, for good. The page shows them (src/v109.js) with the prices the App Store names, in the buyer's own money; nothing about a
/// purchase is kept anywhere but on this phone and with Apple.
@MainActor
final class Shop {
    static let shared = Shop()
    static let ids = ["one": "app.readwood.ios.diary100", "all": "app.readwood.ios.unlimited"]

    private weak var web: WKWebView?
    private var goods: [String: Product] = [:]
    private var listening: Task<Void, Never>?

    /// From the start of the app on: what was bought elsewhere, allowed later (Ask to Buy) or cut off half way arrives here.
    func watch(_ view: WKWebView?) {
        web = view
        guard listening == nil else { return }
        listening = Task { [weak self] in
            for await result in Transaction.unfinished { await self?.take(result) }
            await self?.tell()
            for await result in Transaction.updates {
                await self?.take(result)
                await self?.tell()
            }
        }
    }

    // MARK: what the page asks

    func state() async -> [String: Any] {
        if goods.count < Shop.ids.count, let found = try? await Product.products(for: Array(Shop.ids.values)) {
            for item in found { goods[item.id] = item }
        }
        var list: [[String: Any]] = []
        for (name, id) in Shop.ids {
            guard let item = goods[id] else { continue }
            list.append([
                "id": name,
                "price": item.displayPrice,
                "amount": NSDecimalNumber(decimal: item.price).stringValue,
                "cur": item.priceFormatStyle.currencyCode
            ])
        }
        var answer = await owned()
        answer["goods"] = list
        answer["result"] = list.isEmpty ? "none" : "ok"
        return answer
    }

    func buy(_ name: String) async -> [String: Any] {
        guard let id = Shop.ids[name] else { return ["result": "fail"] }
        if goods[id] == nil { _ = await state() }
        guard let item = goods[id] else { return await owned(with: "none") }
        do {
            switch try await item.purchase() {
            case .success(let result):
                let good = await take(result)
                return await owned(with: good ? "ok" : "fail")
            case .pending: return await owned(with: "wait")
            case .userCancelled: return await owned(with: "cancel")
            @unknown default: return await owned(with: "fail")
            }
        } catch {
            return await owned(with: "fail")
        }
    }

    /// One diary has been made with what was bought for it.
    func use() async -> [String: Any] {
        var book = Ledger.read()
        book.left = max(0, book.left - 1)
        book.write()
        return await owned()
    }

    func restore() async -> [String: Any] {
        do { try await AppStore.sync() } catch { return await owned(with: "cancel") }
        for await result in Transaction.unfinished { await take(result) }
        return await owned(with: "ok")
    }

    /// A code of ours — an offer code made in App Store Connect for one of the two products — is typed into Apple's own sheet. The app takes
    /// no code itself (App Review 3.1.1). What the code gives arrives like any other purchase (`watch`), also when it was redeemed in the
    /// App Store or by a link while the app was not running.
    func redeem() async -> [String: Any] {
        let scenes = UIApplication.shared.connectedScenes.compactMap { $0 as? UIWindowScene }
        guard let scene = web?.window?.windowScene ?? scenes.first(where: { $0.activationState == .foregroundActive }) ?? scenes.first else {
            return await owned(with: "fail")
        }
        do { try await AppStore.presentOfferCodeRedeemSheet(in: scene) } catch { return await owned(with: "fail") }
        for await result in Transaction.unfinished { await take(result) }
        return await owned(with: "ok")
    }

    // MARK: what there is

    private func owned(with result: String? = nil) async -> [String: Any] {
        var every = false
        for await entry in Transaction.currentEntitlements {
            if case .verified(let deal) = entry, deal.productID == Shop.ids["all"], deal.revocationDate == nil { every = true }
        }
        var answer: [String: Any] = ["all": every, "credits": Ledger.read().left]
        if let result = result { answer["result"] = result }
        return answer
    }

    /// Only what Apple has signed counts. A diary that was paid for is written down before the App Store is told it was handed over, and each
    /// purchase counts once; one that was given back is taken off again if it has not been used.
    @discardableResult
    private func take(_ result: VerificationResult<Transaction>) async -> Bool {
        guard case .verified(let deal) = result else { return false }
        if deal.productID == Shop.ids["one"] {
            var book = Ledger.read()
            let mark = String(deal.id)
            if deal.revocationDate == nil {
                if !book.seen.contains(mark) {
                    book.seen.append(mark)
                    book.left += max(1, deal.purchasedQuantity)
                    book.write()
                }
            } else if book.seen.contains(mark), !book.back.contains(mark) {
                book.back.append(mark)
                book.left = max(0, book.left - max(1, deal.purchasedQuantity))
                book.write()
            }
        }
        await deal.finish()
        return deal.revocationDate == nil
    }

    private func tell() async {
        let answer = await owned()
        guard let data = try? JSONSerialization.data(withJSONObject: answer), let text = String(data: data, encoding: .utf8) else { return }
        _ = try? await web?.evaluateJavaScript("window.RWSHOP&&RWSHOP.told(\(text));0")
    }
}

/// The diaries paid for and not yet made. In the keychain, so they are still there after the app was deleted and installed again; and beside
/// the app's own settings, should the keychain not answer.
struct Ledger: Codable {
    private static let spare = "shop.diary100"

    var left = 0
    var seen: [String] = []
    var back: [String] = []

    private static var place: [String: Any] {
        [kSecClass as String: kSecClassGenericPassword, kSecAttrService as String: "app.readwood.ios.shop", kSecAttrAccount as String: "diary100"]
    }

    static func read() -> Ledger {
        var ask = place
        ask[kSecReturnData as String] = true
        ask[kSecMatchLimit as String] = kSecMatchLimitOne
        var found: CFTypeRef?
        let kept = SecItemCopyMatching(ask as CFDictionary, &found) == errSecSuccess ? found as? Data : nil
        guard let data = kept ?? UserDefaults.standard.data(forKey: spare),
              let book = try? JSONDecoder().decode(Ledger.self, from: data) else { return Ledger() }
        return book
    }

    func write() {
        guard let data = try? JSONEncoder().encode(self) else { return }
        UserDefaults.standard.set(data, forKey: Ledger.spare)
        let change = [kSecValueData as String: data]
        if SecItemUpdate(Ledger.place as CFDictionary, change as CFDictionary) == errSecItemNotFound {
            var item = Ledger.place
            item[kSecValueData as String] = data
            item[kSecAttrAccessible as String] = kSecAttrAccessibleAfterFirstUnlock
            SecItemAdd(item as CFDictionary, nil)
        }
    }
}
