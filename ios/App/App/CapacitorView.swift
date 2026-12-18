import SwiftUI
import UIKit
import WebKit
import Capacitor

public struct CapacitorView: UIViewControllerRepresentable {
    public func makeUIViewController(context: Context) -> UIViewController {
        AppShellController()
    }

    public func updateUIViewController(_ vc: UIViewController, context: Context) {}
}

/// The app's real iOS tab bar (Liquid Glass on iOS 26+), wrapped around the single Capacitor web view.
///
/// Every tab is an empty host; the one web view moves into whichever host is selected, so switching tabs
/// never reloads anything. The web page drives it: `useNativeTabs` (src/lib/native.ts) posts `{visible, tab}`
/// to the `cbTabs` message handler, and a tap here calls `window.__cbTab(index)`: the Cove switches panels,
/// other pages route to the Cove. Breathe is an action, not a place, so it never becomes the selected tab.
final class AppShellController: UITabBarController, UITabBarControllerDelegate {
    struct Tab { let title: String; let symbol: String; let path: String; var action = false }

    // Same order as NATIVE_TABS in src/lib/native.ts (the Cove's own bar on the website)
    static let tabs = [
        Tab(title: "Explore", symbol: "safari", path: "/cove"),
        Tab(title: "Today", symbol: "sun.max", path: "/cove?view=today"),
        Tab(title: "Breathe", symbol: "water.waves", path: "/cove?breathe=1", action: true),
        Tab(title: "My log", symbol: "calendar", path: "/cove?view=log"),
        Tab(title: "Cottage", symbol: "house", path: "/cove?view=room"),
    ]

    private let web = WebViewController()
    private var lastInset: CGFloat = -1

    override func viewDidLoad() {
        super.viewDidLoad()
        delegate = self
        view.backgroundColor = UIColor(red: 0xfb / 255, green: 0xfc / 255, blue: 1, alpha: 1)
        tabBar.tintColor = UIColor(red: 0x16 / 255, green: 0x73 / 255, blue: 0xad / 255, alpha: 1) // sky-dark

        let sun = UIColor(red: 0xe8 / 255, green: 0x93 / 255, blue: 0x00 / 255, alpha: 1)
        viewControllers = Self.tabs.map { tab in
            let host = UIViewController()
            host.view.backgroundColor = view.backgroundColor
            var image = UIImage(systemName: tab.symbol)
            var selected = UIImage(systemName: tab.symbol + ".fill") ?? image
            if tab.action { // Breathe stays sun-orange, like the website's round wave button
                image = image?.withTintColor(sun, renderingMode: .alwaysOriginal)
                selected = image
            }
            host.tabBarItem = UITabBarItem(title: tab.title, image: image, selectedImage: selected)
            return host
        }

        web.shell = self
        attachWeb(to: selectedViewController ?? viewControllers![0])
        setTabsVisible(false, animated: false) // landing and sign-in pages have no tabs
    }

    override var childForStatusBarStyle: UIViewController? { web }
    override var childForStatusBarHidden: UIViewController? { web }

    override func viewDidLayoutSubviews() {
        super.viewDidLayoutSubviews()
        publishInset()
    }

    // MARK: Tabs

    func tabBarController(_ tbc: UITabBarController, shouldSelect vc: UIViewController) -> Bool {
        guard let i = viewControllers?.firstIndex(of: vc) else { return false }
        let tab = Self.tabs[i]
        if vc === selectedViewController, !tab.action {
            web.run("window.__cbTop ? window.__cbTop() : window.scrollTo({top: 0, behavior: 'smooth'})") // back to top
            return true
        }
        web.run("window.__cbTab ? window.__cbTab(\(i)) : location.assign('\(tab.path)')")
        return !tab.action
    }

    func tabBarController(_ tbc: UITabBarController, didSelect vc: UIViewController) {
        attachWeb(to: vc)
    }

    /// From the page: show or hide the bar, and which tab the current screen belongs to (-1 = none, keep the last).
    func pageUpdate(visible: Bool, tab: Int) {
        if tab >= 0, tab < Self.tabs.count, !Self.tabs[tab].action, tab != selectedIndex {
            selectedIndex = tab
            attachWeb(to: viewControllers![tab])
        }
        setTabsVisible(visible, animated: true)
    }

    private func setTabsVisible(_ visible: Bool, animated: Bool) {
        if #available(iOS 18.0, *) {
            if isTabBarHidden == visible { setTabBarHidden(!visible, animated: animated) }
        } else {
            tabBar.isHidden = !visible
        }
        view.setNeedsLayout()
        lastInset = -1
        DispatchQueue.main.asyncAfter(deadline: .now() + 0.35) { [weak self] in self?.publishInset() }
    }

    private func attachWeb(to host: UIViewController) {
        guard web.parent !== host else { return }
        if web.parent != nil {
            web.willMove(toParent: nil)
            web.view.removeFromSuperview()
            web.removeFromParent()
        }
        host.addChild(web)
        web.view.frame = host.view.bounds
        web.view.autoresizingMask = [.flexibleWidth, .flexibleHeight]
        host.view.addSubview(web.view)
        web.didMove(toParent: host)
        if #available(iOS 15.0, *), let scroll = web.webView?.scrollView {
            host.setContentScrollView(scroll, for: .bottom)
        }
    }

    /// Tell the page how much of the bottom the glass bar covers, so content and floating buttons clear it.
    private func publishInset() {
        let covered: CGFloat
        let hidden: Bool
        if #available(iOS 18.0, *) { hidden = isTabBarHidden } else { hidden = tabBar.isHidden }
        covered = hidden ? 0 : max(0, view.bounds.maxY - tabBar.frame.minY)
        guard covered != lastInset else { return }
        lastInset = covered
        web.run("document.documentElement.style.setProperty('--cb-tabbar-h', '\(Int(covered.rounded()))px')")
    }

    func pageLoaded() {
        lastInset = -1
        publishInset()
    }
}

/// The Capacitor bridge, plus the `cbTabs` message channel the page uses to talk to the tab bar.
final class WebViewController: CAPBridgeViewController, WKScriptMessageHandler {
    weak var shell: AppShellController?

    override func capacitorDidLoad() {
        super.capacitorDidLoad()
        webView?.configuration.userContentController.add(WeakMessageHandler(self), name: "cbTabs")
    }

    func userContentController(_ ucc: WKUserContentController, didReceive message: WKScriptMessage) {
        guard let body = message.body as? [String: Any] else { return }
        let visible = body["visible"] as? Bool ?? false
        let tab = (body["tab"] as? NSNumber)?.intValue ?? -1
        shell?.pageUpdate(visible: visible, tab: tab)
        if visible { shell?.pageLoaded() }
    }

    func run(_ js: String) {
        webView?.evaluateJavaScript(js, completionHandler: nil)
    }
}

/// WKUserContentController holds its handlers strongly; this breaks the cycle.
private final class WeakMessageHandler: NSObject, WKScriptMessageHandler {
    weak var target: WKScriptMessageHandler?
    init(_ target: WKScriptMessageHandler) { self.target = target }
    func userContentController(_ ucc: WKUserContentController, didReceive message: WKScriptMessage) {
        target?.userContentController(ucc, didReceive: message)
    }
}
