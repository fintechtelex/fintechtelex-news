import BackgroundTasks
import Foundation
import UserNotifications

/// Checks fintechtelex.com for a new story in the background and shows an alert. No personal data is sent.
enum NewsAlerts {
    static let taskID = "com.fintechtelex.app.news"
    private static let feed = URL(string: "https://fintechtelex.com/wp-json/wp/v2/posts?per_page=1&_fields=id,title")!
    private static let lastKey = "ft_last_id"

    static func register() {
        BGTaskScheduler.shared.register(forTaskWithIdentifier: taskID, using: nil) { task in
            schedule()
            let work = Task {
                let ok = await check()
                task.setTaskCompleted(success: ok)
            }
            task.expirationHandler = { work.cancel() }
        }
    }

    static func schedule() {
        let r = BGAppRefreshTaskRequest(identifier: taskID)
        r.earliestBeginDate = Date(timeIntervalSinceNow: 30 * 60)
        try? BGTaskScheduler.shared.submit(r)
    }

    /// Set from the in-app switch through Capacitor Preferences (group "CapacitorStorage").
    private static var enabled: Bool {
        UserDefaults.standard.string(forKey: "CapacitorStorage.notify") != "off"
    }

    struct Story { let id: Int; let title: String }

    static func parse(_ data: Data) -> Story? {
        guard let list = try? JSONSerialization.jsonObject(with: data) as? [[String: Any]], let p = list.first,
              let id = p["id"] as? Int, let html = (p["title"] as? [String: Any])?["rendered"] as? String else { return nil }
        return Story(id: id, title: plain(html))
    }

    static func plain(_ html: String) -> String {
        var s = html.replacingOccurrences(of: "<[^>]+>", with: "", options: .regularExpression)
        while let m = s.range(of: "&#[0-9]+;", options: .regularExpression) {
            let n = UInt32(s[m].dropFirst(2).dropLast()) ?? 32
            s.replaceSubrange(m, with: UnicodeScalar(n).map(String.init) ?? "")
        }
        for (a, b) in [("&quot;", "\""), ("&lt;", "<"), ("&gt;", ">"), ("&nbsp;", " "), ("&hellip;", "…"), ("&amp;", "&")] {
            s = s.replacingOccurrences(of: a, with: b)
        }
        return s
    }

    static func check() async -> Bool {
        guard enabled else { return true }
        var req = URLRequest(url: feed, cachePolicy: .reloadIgnoringLocalCacheData, timeoutInterval: 15)
        req.setValue("FintechTelexApp/2.0 (iOS)", forHTTPHeaderField: "User-Agent")
        guard let (data, resp) = try? await URLSession.shared.data(for: req),
              (resp as? HTTPURLResponse)?.statusCode == 200, let story = parse(data) else { return false }
        let last = UserDefaults.standard.integer(forKey: lastKey)
        UserDefaults.standard.set(max(last, story.id), forKey: lastKey)
        if last == 0 || story.id <= last { return true } // the first run only sets a baseline
        let c = UNMutableNotificationContent()
        c.title = "Fintech Telex"
        c.body = story.title
        c.sound = .default
        c.userInfo = ["cap_extra": ["postId": story.id]] // read by the LocalNotifications plugin when tapped
        try? await UNUserNotificationCenter.current().add(UNNotificationRequest(identifier: String(story.id), content: c, trigger: nil))
        return true
    }
}
