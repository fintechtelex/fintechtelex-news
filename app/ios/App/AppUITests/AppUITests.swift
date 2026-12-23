import XCTest

/// Uses the app like a reader would and keeps a screenshot of each main screen (also used for the App Store).
final class AppUITests: XCTestCase {
    let app = XCUIApplication()

    func shot(_ name: String) {
        let a = XCTAttachment(screenshot: XCUIScreen.main.screenshot())
        a.name = name; a.lifetime = .keepAlways; add(a)
    }
    func tab(_ name: String) { app.buttons.matching(NSPredicate(format: "label ENDSWITH %@", name)).allElementsBoundByIndex.last!.tap(); sleep(2) }

    func testReaderJourney() {
        continueAfterFailure = false
        app.launch()
        let allow = XCUIApplication(bundleIdentifier: "com.apple.springboard").buttons["Allow"]
        XCTAssertTrue(allow.waitForExistence(timeout: 20), "notification prompt")
        allow.tap()
        let dated = app.staticTexts.matching(NSPredicate(format: "label MATCHES %@", ".*[A-Z][a-z]{2} [0-9]{1,2}, 20[0-9]{2}.*"))
        XCTAssertTrue(dated.firstMatch.waitForExistence(timeout: 30), "stories load")
        sleep(6); shot("1-home")

        dated.firstMatch.tap()
        let save = app.buttons["Save for offline"]
        XCTAssertTrue(save.waitForExistence(timeout: 20), "article opens")
        sleep(5); shot("2-article")
        save.tap()
        XCTAssertTrue(app.buttons["Saved"].firstMatch.waitForExistence(timeout: 5), "story saved")
        app.buttons["Share"].tap(); sleep(4); shot("x-share")
        let close = app.buttons["Close"].firstMatch
        if close.exists { close.tap() } else { app.coordinate(withNormalizedOffset: CGVector(dx: 0.5, dy: 0.06)).tap() }
        sleep(2)
        app.buttons["Back"].tap()
        XCTAssertTrue(dated.firstMatch.waitForExistence(timeout: 10), "back to list")

        tab("Sections"); shot("3-sections")
        tab("Data"); shot("4-data")
        app.buttons.matching(NSPredicate(format: "label BEGINSWITH %@", "Remittance Cost Calculator")).firstMatch.tap()
        XCTAssertTrue(XCUIApplication(bundleIdentifier: "com.apple.mobilesafari").wait(for: .runningForeground, timeout: 20), "web pages open in Safari")
        app.activate(); sleep(2)
        tab("Saved"); XCTAssertTrue(dated.firstMatch.waitForExistence(timeout: 5), "saved list"); shot("x-saved")
        tab("Settings"); XCTAssertFalse(app.buttons["Open"].exists, "no ad settings on iOS"); shot("5-settings")
        app.buttons["Dark"].tap(); tab("Home"); _ = dated.firstMatch.waitForExistence(timeout: 20); sleep(6); shot("6-dark")
        app.swipeUp(); sleep(2); shot("x-scrolled")
    }

    /// Runs after testReaderJourney, which allows notifications.
    func testZAlertOpensStory() {
        app.launchArguments = ["-testAlert"]
        app.launch(); sleep(5)
        XCUIDevice.shared.press(.home)
        // iOS 26 does not expose the alert to UI tests, so tap once a second where it appears.
        // Only the alert can lead to a story, so the check below still proves it was shown and opened.
        // Once the app is open, the same spot is the empty middle of its header.
        let home = XCUIApplication(bundleIdentifier: "com.apple.springboard")
        let spot = CGVector(dx: 0.5, dy: UIDevice.current.userInterfaceIdiom == .pad ? 0.04 : 0.075)
        sleep(3)
        for i in 0..<15 { shot("x-alert-\(i)"); home.coordinate(withNormalizedOffset: spot).tap(); sleep(1) }
        XCTAssertTrue(app.buttons["Save for offline"].waitForExistence(timeout: 30) || app.buttons["Saved"].exists, "alert opens the story"); shot("x-alert-story")
    }
}
