// Nexus Screen Share: das Status-Display als zweiter Bildschirm. Startet nie von selbst.
import AppKit
import ScreenCaptureKit
import CoreImage
import ImageIO
import IOKit
import IOKit.serial

let W = 480, H = 320, MAXJPEG = 45_000

let LOG = FileManager.default.homeDirectoryForCurrentUser.appendingPathComponent("Library/Logs/NexusScreenShare.log")
func log(_ t: String) {
    let d = Data("\(ISO8601DateFormatter().string(from: Date())) \(t)\n".utf8)
    if let h = try? FileHandle(forWritingTo: LOG) { _ = try? h.seekToEnd(); try? h.write(contentsOf: d); try? h.close() }
    else { try? d.write(to: LOG) }
}

// ---------- virtueller Bildschirm ----------
func makeDisplay() -> CGVirtualDisplay? {
    let d = CGVirtualDisplayDescriptor()
    d.queue = DispatchQueue.main
    d.name = "Nexus Screen Share"
    d.maxPixelsWide = 960; d.maxPixelsHigh = 640
    d.sizeInMillimeters = CGSize(width: 160, height: 107)
    d.vendorID = 0x303a; d.productID = 0x3248; d.serialNum = 1
    guard let v = CGVirtualDisplay(descriptor: d) else { return nil }
    let s = CGVirtualDisplaySettings()
    s.hiDPI = 0
    s.modes = [CGVirtualDisplayMode(width: 960, height: 640, refreshRate: 60)]
    guard v.apply(s), v.displayID != 0 else { return nil }
    return v
}
// rechts neben den Hauptbildschirm, erweitert statt gespiegelt; der Hauptbildschirm bleibt, wie er ist
func place(_ id: CGDirectDisplayID) {
    var c: CGDisplayConfigRef?
    guard CGBeginDisplayConfiguration(&c) == .success else { return }
    CGConfigureDisplayMirrorOfDisplay(c, id, kCGNullDirectDisplay)
    CGConfigureDisplayOrigin(c, id, Int32(CGDisplayBounds(CGMainDisplayID()).width), 0)
    CGCompleteDisplayConfiguration(c, .forSession)
}

// ---------- Verbindung zum Display ----------
struct Fail: Error { let text: String; init(_ t: String) { text = t } }
protocol Link: AnyObject {
    func hello() throws
    func send(_ jpeg: Data) throws      // wartet, bis das Bild angezeigt ist
    func close()
}

func espPorts() -> [String] {
    var out: [String] = []
    var it: io_iterator_t = 0
    guard IOServiceGetMatchingServices(kIOMainPortDefault, IOServiceMatching(kIOSerialBSDServiceValue), &it) == KERN_SUCCESS else { return out }
    while case let s = IOIteratorNext(it), s != 0 {
        let vid = IORegistryEntrySearchCFProperty(s, kIOServicePlane, "idVendor" as CFString, kCFAllocatorDefault,
                    IOOptionBits(kIORegistryIterateRecursively | kIORegistryIterateParents)) as? Int
        if vid == 0x303a, let p = IORegistryEntryCreateCFProperty(s, kIOCalloutDeviceKey as CFString, kCFAllocatorDefault, 0)?.takeRetainedValue() as? String { out.append(p) }
        IOObjectRelease(s)
    }
    IOObjectRelease(it)
    return out
}

final class UsbLink: Link {
    var fd: Int32 = -1
    var buf = Data()
    func hello() throws {
        guard let path = espPorts().first else { throw Fail("Kein Display am USB gefunden") }
        fd = open(path, O_RDWR | O_NOCTTY | O_NONBLOCK)
        if fd < 0 { throw Fail("USB ist gerade belegt") }
        _ = ioctl(fd, TIOCEXCL)
        var t = termios(); tcgetattr(fd, &t); cfmakeraw(&t); cfsetspeed(&t, speed_t(B115200)); tcsetattr(fd, TCSANOW, &t)
        tcflush(fd, TCIOFLUSH)
        try write(Data("NXHELLO\n".utf8))
        let end = Date().addingTimeInterval(36)
        while Date() < end {
            guard let l = line(1) else { continue }
            if l == "NXOK" { return }
            if l == "NXNO" { throw Fail("Am Display nicht erlaubt") }
        }
        throw Fail("Keine Antwort vom Display")
    }
    func write(_ d: Data) throws {
        var off = 0
        let end = Date().addingTimeInterval(3)
        try d.withUnsafeBytes { (p: UnsafeRawBufferPointer) in
            while off < d.count {
                let n = Darwin.write(fd, p.baseAddress! + off, d.count - off)
                if n > 0 { off += n }
                else if (n < 0 && errno != EAGAIN) || Date() > end { throw Fail("USB-Verbindung verloren") }
                else { usleep(1000) }
            }
        }
    }
    func line(_ wait: TimeInterval) -> String? {
        let end = Date().addingTimeInterval(wait)
        while true {
            if let i = buf.firstIndex(of: 10) {
                let l = String(decoding: buf[buf.startIndex..<i], as: UTF8.self).trimmingCharacters(in: .whitespacesAndNewlines)
                buf.removeSubrange(buf.startIndex...i)
                return l
            }
            var p = pollfd(fd: fd, events: Int16(POLLIN), revents: 0)
            if poll(&p, 1, 50) > 0 {
                var tmp = [UInt8](repeating: 0, count: 512)
                let n = read(fd, &tmp, 512)
                if n > 0 { buf.append(contentsOf: tmp[0..<n]) } else if n == 0 || errno != EAGAIN { return nil }
            }
            if Date() > end { return nil }
        }
    }
    func send(_ jpeg: Data) throws {
        var len = UInt32(jpeg.count).littleEndian
        var frame = Data("NXF1".utf8); frame.append(Data(bytes: &len, count: 4)); frame.append(jpeg)
        try write(frame)
        let end = Date().addingTimeInterval(3)
        while Date() < end {
            guard let l = line(0.5) else { continue }
            if l == "K" { return }
            if l == "NXEND" { throw Fail("Am Display beendet") }
        }
        throw Fail("Display antwortet nicht mehr")
    }
    func close() { if fd >= 0 { Darwin.close(fd); fd = -1 } }
}

final class WifiLink: Link {
    let base = "http://claude-display.local/spiegel/"
    var token = ""
    func post(_ path: String, _ body: Data?, _ timeout: TimeInterval) throws -> (Int, Data) {
        var r = URLRequest(url: URL(string: base + path)!, timeoutInterval: timeout)
        r.httpMethod = "POST"; r.httpBody = body ?? Data(); r.setValue("text/plain", forHTTPHeaderField: "Content-Type")
        let done = DispatchSemaphore(value: 0)
        var out: (Int, Data) = (0, Data()); var err: Error?
        URLSession.shared.dataTask(with: r) { d, resp, e in out = ((resp as? HTTPURLResponse)?.statusCode ?? 0, d ?? Data()); err = e; done.signal() }.resume()
        done.wait()
        if err != nil { throw Fail("Display im WLAN nicht erreichbar") }
        return out
    }
    func hello() throws {
        let (code, data) = try post("start", nil, 36)
        guard code == 200, let j = try? JSONSerialization.jsonObject(with: data) as? [String: String], let t = j["token"] else { throw Fail("Am Display nicht erlaubt") }
        token = t
    }
    func send(_ jpeg: Data) throws {
        if try post("bild?t=" + token, jpeg, 4).0 != 200 { throw Fail("Am Display beendet") }
    }
    func close() { if !token.isEmpty { _ = try? post("ende?t=" + token, nil, 2); token = "" } }
}

// ---------- Aufnahme und Senden ----------
final class Grabber: NSObject, SCStreamOutput, SCStreamDelegate {
    var stream: SCStream?
    let lock = NSLock()
    var image: CGImage?
    var fresh = false
    var dead = false
    let ci = CIContext()
    func start(_ id: CGDirectDisplayID) async throws {
        var display: SCDisplay?
        for _ in 0..<30 {
            display = try await SCShareableContent.excludingDesktopWindows(false, onScreenWindowsOnly: true).displays.first { $0.displayID == id }
            if display != nil { break }
            try await Task.sleep(nanoseconds: 100_000_000)
        }
        guard let d = display else { throw Fail("Neuer Bildschirm nicht gefunden") }
        let c = SCStreamConfiguration()
        c.width = W; c.height = H
        c.pixelFormat = kCVPixelFormatType_32BGRA
        c.minimumFrameInterval = CMTime(value: 1, timescale: 15)
        c.showsCursor = true
        c.queueDepth = 3
        let s = SCStream(filter: SCContentFilter(display: d, excludingWindows: []), configuration: c, delegate: self)
        try s.addStreamOutput(self, type: .screen, sampleHandlerQueue: DispatchQueue(label: "bild"))
        try await s.startCapture()
        stream = s
    }
    func stream(_ stream: SCStream, didOutputSampleBuffer b: CMSampleBuffer, of type: SCStreamOutputType) {
        guard type == .screen, let px = b.imageBuffer else { return }
        let img = CIImage(cvPixelBuffer: px)
        guard let cg = ci.createCGImage(img, from: img.extent) else { return }
        lock.lock(); image = cg; fresh = true; lock.unlock()
    }
    func stream(_ stream: SCStream, didStopWithError error: Error) { dead = true }
    func take() -> (CGImage?, Bool) { lock.lock(); defer { lock.unlock() }; let f = fresh; fresh = false; return (image, f) }
    func stop() { stream?.stopCapture { _ in }; stream = nil }
}

func jpegData(_ img: CGImage) -> Data? {
    for q in [0.7, 0.55, 0.4, 0.28, 0.18, 0.1] {
        let d = NSMutableData()
        guard let dest = CGImageDestinationCreateWithData(d, "public.jpeg" as CFString, 1, nil) else { return nil }
        CGImageDestinationAddImage(dest, img, [kCGImageDestinationLossyCompressionQuality: q] as CFDictionary)
        CGImageDestinationFinalize(dest)
        if d.length <= MAXJPEG { return d as Data }
    }
    return nil
}

// ---------- Menüleiste ----------
final class Session { var stopped = false }

final class App: NSObject, NSApplicationDelegate {
    let item = NSStatusBar.system.statusItem(withLength: NSStatusItem.variableLength)
    let state = NSMenuItem(title: "Aus", action: nil, keyEquivalent: "")
    var session: Session?
    var display: CGVirtualDisplay?
    var grabber: Grabber?
    func applicationDidFinishLaunching(_ n: Notification) {
        item.button?.image = NSImage(systemSymbolName: "display", accessibilityDescription: "Nexus Screen Share")
        let m = NSMenu()
        state.isEnabled = false
        m.addItem(state); m.addItem(.separator())
        for (t, a) in [("Start USB-C", #selector(usb)), ("Start WLAN", #selector(wifi)), ("Stopp", #selector(stop))] {
            let i = NSMenuItem(title: t, action: a, keyEquivalent: ""); i.target = self; m.addItem(i)
        }
        m.addItem(.separator())
        m.addItem(NSMenuItem(title: "Beenden", action: #selector(NSApplication.terminate(_:)), keyEquivalent: "q"))
        item.menu = m
        log("gestartet, Aufnahme erlaubt: \(CGPreflightScreenCaptureAccess()), USB: \(espPorts())")
        DispatchQueue.main.async { if !self.fromLink { self.welcome() } }
    }
    // nexus-screenshare://start?via=usb|wlan (Knöpfe in Nexus). Am Display muss trotzdem „Ja“ getippt werden.
    var fromLink = false
    func application(_ a: NSApplication, open urls: [URL]) {
        guard let u = urls.first, u.scheme == "nexus-screenshare", u.host == "start" else { return }
        fromLink = true
        if u.query == "via=wlan" { wifi() } else if u.query == "via=usb" { usb() }
    }
    func say(_ t: String) { state.title = t; log(t) }
    var showing = false
    // Fenster mit Text und Knöpfen; gibt den Index des gedrückten Knopfs zurück
    func ask(_ title: String, _ text: String, _ buttons: [String]) -> Int {
        if showing { return -1 }
        showing = true; defer { showing = false }
        let a = NSAlert(); a.messageText = title; a.informativeText = text
        for b in buttons { a.addButton(withTitle: b) }
        NSApp.activate(ignoringOtherApps: true)
        return a.runModal().rawValue - NSApplication.ModalResponse.alertFirstButtonReturn.rawValue
    }
    func welcome() {
        if session != nil { return }
        switch ask("Nexus Screen Share", "Das Display wird ein zusätzlicher Bildschirm rechts neben deinem Mac.\n\nSpäter erreichst du das Menü über das Bildschirm-Symbol oben in der Menüleiste.", ["Start USB-C", "Start WLAN", "Schließen", "Programm beenden"]) {
        case 0: usb()
        case 1: wifi()
        case 3: NSApp.terminate(nil)
        default: break
        }
    }
    func needPermission() {
        say("Bildschirmaufnahme fehlt")
        CGRequestScreenCaptureAccess()
        switch ask("Bildschirmaufnahme erlauben", "macOS lässt Nexus Screen Share noch nicht aufnehmen.\n\n1. Systemeinstellungen → Datenschutz & Sicherheit → Bildschirmaufnahme\n2. „Nexus Screen Share“ einschalten\n3. Hier auf „Neu starten“ klicken", ["Systemeinstellungen öffnen", "Neu starten", "Abbrechen"]) {
        case 0: NSWorkspace.shared.open(URL(string: "x-apple.systempreferences:com.apple.preference.security?Privacy_ScreenCapture")!)
        case 1:
            let c = NSWorkspace.OpenConfiguration(); c.createsNewApplicationInstance = true
            NSWorkspace.shared.openApplication(at: Bundle.main.bundleURL, configuration: c) { _, _ in DispatchQueue.main.async { NSApp.terminate(nil) } }
        default: break
        }
    }
    func applicationShouldHandleReopen(_ a: NSApplication, hasVisibleWindows: Bool) -> Bool { welcome(); return false }
    @objc func usb() { begin(UsbLink()) }
    @objc func wifi() { begin(WifiLink()) }
    @objc func stop() { end("Aus") }
    func end(_ why: String) {
        session?.stopped = true; session = nil
        grabber?.stop(); grabber = nil
        autoreleasepool { display = nil }          // damit verschwindet der zusätzliche Bildschirm
        say(why)
    }
    func begin(_ link: Link) {
        if session != nil { return }
        if !CGPreflightScreenCaptureAccess() { needPermission(); return }
        let s = Session(); session = s
        say("Am Display „Ja“ antippen …")
        Thread.detachNewThread { self.run(s, link) }
    }
    func run(_ s: Session, _ link: Link) {
        var why = "Aus"
        do {
            try link.hello()
            if s.stopped { link.close(); return }
            let g = Grabber()
            var id: CGDirectDisplayID = 0
            DispatchQueue.main.sync {
                if s.stopped { return }
                self.display = makeDisplay()
                if let v = self.display { id = v.displayID; place(id); self.grabber = g }
            }
            if s.stopped { link.close(); return }
            if id == 0 { throw Fail("Zusätzlicher Bildschirm ließ sich nicht anlegen") }
            let done = DispatchSemaphore(value: 0); var err: Error?
            Task { do { try await g.start(id) } catch { err = error }; done.signal() }
            done.wait()
            if let e = err { throw (e as? Fail) ?? Fail("Aufnahme fehlgeschlagen") }
            DispatchQueue.main.async { if !s.stopped { self.say("Läuft. Antippen am Display beendet.") } }
            var last = Date.distantPast
            while !s.stopped {
                if g.dead { throw Fail("Aufnahme abgebrochen") }
                let (img, fresh) = g.take()
                // das Display beendet nach 5 s ohne Bild: bei Stillstand alle 1,5 s wiederholen
                if let img = img, fresh || Date().timeIntervalSince(last) > 1.5, let j = jpegData(img) {
                    try link.send(j); last = Date()
                } else { usleep(20_000) }
            }
        } catch { why = (error as? Fail)?.text ?? "Fehler" }
        link.close()
        DispatchQueue.main.async {
            if self.session !== s { return }
            self.end(why)
            if why != "Aus" && why != "Am Display beendet" { _ = self.ask("Nexus Screen Share", why, ["OK"]) }
        }
    }
}

let app = NSApplication.shared
// (--selbsttest/--zaehlen Testcode weggelassen, für die Funktion nicht nötig)
let delegate = App()
app.delegate = delegate
app.setActivationPolicy(.accessory)
app.run()
