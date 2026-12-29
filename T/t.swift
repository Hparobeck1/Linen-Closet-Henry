import XCTest
final class T:XCTestCase{
  func shot(_ n:String){let a=XCTAttachment(screenshot:XCUIScreen.main.screenshot());a.name=n;a.lifetime = .keepAlways;add(a)}
  func tapAny(_ app:XCUIApplication,_ names:[String],_ wait:Double=6)->Bool{
    let p=NSPredicate(format:"(label IN %@ OR identifier IN %@)",names,names)
    let q=app.descendants(matching:.any).matching(p);let end=Date().addingTimeInterval(wait)
    while Date()<end{for i in 0..<min(q.count,6){let e=q.element(boundBy:i);if e.exists&&e.isHittable{e.tap();return true}};usleep(300000)}
    print("NOTFOUND",names);print(app.debugDescription);return false}
  func testOpen() throws{
    let s=XCUIApplication(bundleIdentifier:"com.apple.mobilesafari"),h=XCUIApplication(bundleIdentifier:"com.apple.springboard")
    s.activate();sleep(6);shot("safari")
    _=tapAny(s,["Continue","Not Now","Close"],2)
    if !tapAny(s,["ShareButton","Share"],5){_=tapAny(s,["MoreMenuButton","More","PageFormatMenuButton"],5);sleep(1);shot("more");_=tapAny(s,["ShareButton","Share"],5)}
    sleep(2);shot("share")
    if !tapAny(s,["Add to Home Screen"],3){s.swipeUp();sleep(1);shot("share2");if !tapAny(s,["Add to Home Screen"],3){_=tapAny(s,["View More","More"],3);sleep(1);s.swipeUp();_=tapAny(s,["Add to Home Screen"],4)}}
    sleep(2);shot("add");_=tapAny(s,["Add"],5);sleep(3);shot("added")
    XCUIDevice.shared.press(.home);sleep(2)
    let icon=h.icons["Linen Closet"]
    for k in 0..<4{if icon.exists&&icon.isHittable{break};if k==0{XCUIDevice.shared.press(.home)}else{h.swipeLeft()};sleep(1)}
    shot("home");print("ICON",icon.exists);XCTAssert(icon.exists)
    print("MARK tap1",Date().timeIntervalSince1970);icon.tap();sleep(9);shot("open1")
    XCUIDevice.shared.press(.home);sleep(3)
    // close it fully from the app switcher
    let c=h.coordinate(withNormalizedOffset:.init(dx:0.5,dy:0.995));c.press(forDuration:0.05,thenDragTo:h.coordinate(withNormalizedOffset:.init(dx:0.5,dy:0.55)),withVelocity:.slow,thenHoldForDuration:1.0);sleep(2);shot("switcher")
    h.coordinate(withNormalizedOffset:.init(dx:0.5,dy:0.5)).press(forDuration:0.05,thenDragTo:h.coordinate(withNormalizedOffset:.init(dx:0.5,dy:0.02)),withVelocity:.fast,thenHoldForDuration:0);sleep(2)
    XCUIDevice.shared.press(.home);sleep(2);shot("home2")
    print("MARK tap2",Date().timeIntervalSince1970);icon.tap();sleep(9);shot("open2")
    XCUIDevice.shared.press(.home);sleep(14);print("MARK tap3",Date().timeIntervalSince1970);icon.tap();sleep(8);shot("open3")
  }
}
