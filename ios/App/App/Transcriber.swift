// AI-assisted: generated with Claude Code (Claude), reviewed by: pending. See README "AI use".
// Voice-note transcripts in the iPad app. Web Speech isn't available in an app's web view, so
// after a recording stops, Quick Capture hands the audio to Apple's speech recognizer here:
//   window.webkit.messageHandlers.transcriber.postMessage({ audio: <base64>, type, language })
// resolves to { text } or rejects with one of: bad-request, unsupported-format, not-allowed,
// unavailable, failed. It's a plain WebKit message handler rather than a Capacitor plugin, so
// it builds with Xcode 15.2 (Capacitor 8 hides some plugin APIs from older Swift compilers).
import Capacitor
import Speech
import UIKit
import WebKit

class CasebookViewController: CAPBridgeViewController {
    override func capacitorDidLoad() {
        super.capacitorDidLoad()
        webView?.configuration.userContentController.addScriptMessageHandler(
            Transcriber(), contentWorld: .page, name: "transcriber")
    }
}

final class Transcriber: NSObject, WKScriptMessageHandlerWithReply {
    // Recognition tasks must stay referenced until they finish.
    private var tasks: [UUID: SFSpeechRecognitionTask] = [:]

    func userContentController(
        _ userContentController: WKUserContentController, didReceive message: WKScriptMessage,
        replyHandler: @escaping (Any?, String?) -> Void
    ) {
        guard let body = message.body as? [String: Any],
            let base64 = body["audio"] as? String,
            let audio = Data(base64Encoded: base64)
        else {
            replyHandler(nil, "bad-request")
            return
        }
        // The web view's MediaRecorder saves AAC in an MP4 container, which Speech can read.
        guard (body["type"] as? String ?? "").contains("mp4") else {
            replyHandler(nil, "unsupported-format")
            return
        }
        let language = body["language"] as? String ?? "en-US"
        SFSpeechRecognizer.requestAuthorization { status in
            DispatchQueue.main.async {
                guard status == .authorized else {
                    replyHandler(nil, "not-allowed")
                    return
                }
                self.recognize(audio, language: language, reply: replyHandler)
            }
        }
    }

    private func recognize(_ audio: Data, language: String, reply: @escaping (Any?, String?) -> Void) {
        let id = UUID()
        let file = FileManager.default.temporaryDirectory
            .appendingPathComponent(id.uuidString).appendingPathExtension("m4a")
        var replied = false
        let finish = { (text: String?, error: String?) in
            DispatchQueue.main.async {
                guard !replied else { return }
                replied = true
                self.tasks[id] = nil
                try? FileManager.default.removeItem(at: file)
                reply(text.map { ["text": $0] }, error)
            }
        }
        do {
            try audio.write(to: file)
        } catch {
            finish(nil, "failed")
            return
        }
        guard let recognizer = SFSpeechRecognizer(locale: Locale(identifier: language)) ?? SFSpeechRecognizer(),
            recognizer.isAvailable
        else {
            finish(nil, "unavailable")
            return
        }
        let request = SFSpeechURLRecognitionRequest(url: file)
        request.shouldReportPartialResults = false
        // On-device when the iPad supports it: works offline and the audio stays on the iPad.
        if recognizer.supportsOnDeviceRecognition { request.requiresOnDeviceRecognition = true }
        tasks[id] = recognizer.recognitionTask(with: request) { result, error in
            if let result, result.isFinal {
                finish(result.bestTranscription.formattedString, nil)
            } else if let error {
                // 203 (server) and 1110 (on-device) mean "no speech detected": an empty transcript.
                let code = (error as NSError).code
                finish(code == 203 || code == 1110 ? "" : nil, code == 203 || code == 1110 ? nil : "failed")
            }
        }
    }
}
