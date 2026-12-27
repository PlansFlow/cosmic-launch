import SwiftUI
import WebKit
import CoreHaptics

@main
struct CosmicLaunchApp: App {
    var body: some Scene {
        WindowGroup {
            FlightView()
        }
    }
}

struct FlightView: View {
    @Environment(\.scenePhase) private var phase
    @State private var failed = false
    @State private var attempt = 0
    var body: some View {
        ZStack {
            Color(red: 0.03, green: 0.05, blue: 0.15)
            if failed {
                VStack(spacing: 20) {
                    Text("Cosmic Launch").font(.title.bold())
                    Text("The game could not load.")
                    Button("Try again") { attempt += 1; failed = false }
                        .buttonStyle(.borderedProminent)
                }.foregroundStyle(.white)
            } else {
                GameSurface(active: phase == .active, failed: $failed).id(attempt)
            }
        }
        .ignoresSafeArea()
        .statusBarHidden()
        .persistentSystemOverlays(.hidden)
        .defersSystemGestures(on: .all) // a thumb near the edge must not open Control Center mid-flight
    }
}

struct GameSurface: UIViewRepresentable {
    let active: Bool
    @Binding var failed: Bool

    func makeCoordinator() -> Coordinator { Coordinator(failure: $failed) }

    func makeUIView(context: Context) -> WKWebView {
        let config = WKWebViewConfiguration()
        config.websiteDataStore = .default()
        config.allowsInlineMediaPlayback = true
        config.mediaTypesRequiringUserActionForPlayback = []
        config.userContentController.add(context.coordinator.haptics, name: "haptic")
        let view = WKWebView(frame: .zero, configuration: config)
        view.navigationDelegate = context.coordinator
        view.isOpaque = false
        view.backgroundColor = .clear
        view.scrollView.backgroundColor = .clear
        view.scrollView.contentInsetAdjustmentBehavior = .never
        view.scrollView.isScrollEnabled = false
        view.scrollView.bounces = false
        view.scrollView.pinchGestureRecognizer?.isEnabled = false
        view.isMultipleTouchEnabled = true
        view.allowsLinkPreview = false
        guard let url = Bundle.main.url(forResource: "Play", withExtension: "html") else {
            context.coordinator.reportFailure()
            return view
        }
        view.loadFileURL(url, allowingReadAccessTo: url)
        return view
    }

    func updateUIView(_ view: WKWebView, context: Context) {
        let coordinator = context.coordinator
        guard coordinator.active != active else { return }
        coordinator.active = active
        if active { coordinator.haptics.wake() } else {
            coordinator.haptics.sleep()
            view.evaluateJavaScript("window.dispatchEvent(new Event('blur'))")
        }
        view.setAllMediaPlaybackSuspended(!active, completionHandler: nil)
    }

    @MainActor
    final class Coordinator: NSObject, WKNavigationDelegate {
        private let failure: Binding<Bool>
        let haptics = Haptics()
        var active = true
        init(failure: Binding<Bool>) { self.failure = failure }
        func reportFailure() { DispatchQueue.main.async { self.failure.wrappedValue = true } }
        func webViewWebContentProcessDidTerminate(_ webView: WKWebView) { reportFailure() }
        func webView(_ webView: WKWebView, didFailProvisionalNavigation navigation: WKNavigation!, withError error: Error) {
            reportFailure()
        }
        func webView(_ webView: WKWebView, didFail navigation: WKNavigation!, withError error: Error) {
            reportFailure()
        }
        func webView(_ webView: WKWebView, decidePolicyFor action: WKNavigationAction, decisionHandler: @escaping (WKNavigationActionPolicy) -> Void) {
            decisionHandler(action.request.url?.isFileURL == true ? .allow : .cancel)
        }
    }
}

/// Plays what the game asks for through `webkit.messageHandlers.haptic`:
/// single taps by kind, and one continuous rumble whose strength follows the engine.
@MainActor
final class Haptics: NSObject, WKScriptMessageHandler {
    private let light = UIImpactFeedbackGenerator(style: .light)
    private let medium = UIImpactFeedbackGenerator(style: .medium)
    private let heavy = UIImpactFeedbackGenerator(style: .heavy)
    private let rigid = UIImpactFeedbackGenerator(style: .rigid)
    private let soft = UIImpactFeedbackGenerator(style: .soft)
    private let tick = UISelectionFeedbackGenerator()
    private let notice = UINotificationFeedbackGenerator()
    private let supported = CHHapticEngine.capabilitiesForHardware().supportsHaptics
    private var engine: CHHapticEngine?
    private var rumble: CHHapticAdvancedPatternPlayer?

    func userContentController(_ controller: WKUserContentController, didReceive message: WKScriptMessage) {
        guard message.frameInfo.isMainFrame, let body = message.body as? [String: Any],
              let kind = body["k"] as? String else { return }
        let strength = min(1, max(0, (body["v"] as? NSNumber)?.doubleValue ?? 1))
        switch kind {
        case "awake": UIApplication.shared.isIdleTimerDisabled = strength > 0
        case "rumble": setRumble(Float(strength))
        case "tick": tick.selectionChanged()
        case "light": light.impactOccurred(intensity: strength)
        case "medium": medium.impactOccurred(intensity: strength)
        case "heavy": heavy.impactOccurred(intensity: strength)
        case "rigid": rigid.impactOccurred(intensity: strength)
        case "soft": soft.impactOccurred(intensity: strength)
        case "success": notice.notificationOccurred(.success)
        case "warning": notice.notificationOccurred(.warning)
        case "error": notice.notificationOccurred(.error)
        case "boom": boom(Float(strength))
        default: break
        }
    }

    func wake() { [light, medium, heavy, rigid, soft].forEach { $0.prepare() } }

    func sleep() {
        UIApplication.shared.isIdleTimerDisabled = false
        rumble = nil
        engine?.stop()
        engine = nil
    }

    private func running() -> CHHapticEngine? {
        guard supported else { return nil }
        if let engine { return engine }
        guard let made = try? CHHapticEngine() else { return nil }
        made.playsHapticsOnly = true
        let forget: @Sendable () -> Void = { [weak self] in
            Task { @MainActor in self?.rumble = nil; self?.engine = nil }
        }
        made.stoppedHandler = { _ in forget() }
        made.resetHandler = forget
        guard (try? made.start()) != nil else { return nil }
        engine = made
        return made
    }

    private func setRumble(_ strength: Float) {
        guard strength > 0 else {
            try? rumble?.stop(atTime: CHHapticTimeImmediate)
            rumble = nil
            return
        }
        if rumble == nil, let engine = running() {
            let event = CHHapticEvent(eventType: .hapticContinuous, parameters: [
                .init(parameterID: .hapticIntensity, value: 1),
                .init(parameterID: .hapticSharpness, value: 0.18)
            ], relativeTime: 0, duration: 20)
            guard let pattern = try? CHHapticPattern(events: [event], parameters: []),
                  let player = try? engine.makeAdvancedPlayer(with: pattern) else { return }
            player.loopEnabled = true
            try? player.start(atTime: CHHapticTimeImmediate)
            rumble = player
        }
        try? rumble?.sendParameters([.init(parameterID: .hapticIntensityControl, value: strength, relativeTime: 0)],
                                    atTime: CHHapticTimeImmediate)
    }

    /// Sonic boom: a hard crack, then a low roll that dies away.
    private func boom(_ strength: Float) {
        guard let engine = running() else { heavy.impactOccurred(intensity: 1); return }
        let crack = CHHapticEvent(eventType: .hapticTransient, parameters: [
            .init(parameterID: .hapticIntensity, value: strength),
            .init(parameterID: .hapticSharpness, value: 0.7)
        ], relativeTime: 0)
        let roll = CHHapticEvent(eventType: .hapticContinuous, parameters: [
            .init(parameterID: .hapticIntensity, value: strength),
            .init(parameterID: .hapticSharpness, value: 0.05)
        ], relativeTime: 0.04, duration: 0.6)
        let fade = CHHapticParameterCurve(parameterID: .hapticIntensityControl, controlPoints: [
            .init(relativeTime: 0, value: 1), .init(relativeTime: 0.64, value: 0)
        ], relativeTime: 0)
        guard let pattern = try? CHHapticPattern(events: [crack, roll], parameterCurves: [fade]),
              let player = try? engine.makePlayer(with: pattern) else { return }
        try? player.start(atTime: CHHapticTimeImmediate)
    }
}
