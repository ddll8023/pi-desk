// 只展示主进程发送的短标签与临时编号，不访问会话文件或系统通知中心。
import AppKit

struct Item: Decodable {
    let id: Int
    let label: String
    let state: String
}
struct Snapshot: Decodable {
    let items: [Item]
    let count: Bool
    let hover: Bool
    let alert: Bool
}

func reply(_ line: String) {
    FileHandle.standardOutput.write(Data((line + "\n").utf8))
}

// 面板显示与悬停不激活应用，只在用户明确进入列表时接收按键。
final class IslandPanel: NSPanel {
    override var canBecomeKey: Bool { true }
}

// 视觉由父视图统一绘制；原生按钮提供读屏名称、按下动作与真实命中边界。
final class IslandButton: NSButton {
    override func draw(_ dirtyRect: NSRect) {}
    override func acceptsFirstMouse(for event: NSEvent?) -> Bool { true }
    override func scrollWheel(with event: NSEvent) { superview?.scrollWheel(with: event) }
}

final class Island: NSView, NSWindowDelegate {
    let panel = IslandPanel(contentRect: .zero, styleMask: [.borderless, .nonactivatingPanel], backing: .buffered, defer: false)
    var snapshot = Snapshot(items: [], count: false, hover: false, alert: false)
    var expanded = false
    var offset = 0
    var top: CGFloat = 0
    var timeout: Timer?
    private var hovering = false
    private var selectedID: Int?
    private var rows: [IslandButton] = []
    override var acceptsFirstResponder: Bool { true }
    override var isFlipped: Bool { true }
    override func acceptsFirstMouse(for event: NSEvent?) -> Bool { true }

    func install() {
        panel.contentView = self
        panel.becomesKeyOnlyIfNeeded = true
        panel.delegate = self
        setAccessibilityElement(false)
        for index in 0...6 {
            let button = IslandButton(frame: .zero)
            button.isBordered = false
            button.title = ""
            button.target = self
            button.action = #selector(activate(_:))
            button.tag = index
            button.isHidden = true
            addSubview(button)
            rows.append(button)
        }
        panel.isOpaque = false
        panel.backgroundColor = .clear
        panel.hasShadow = false
        panel.level = .statusBar
        panel.hidesOnDeactivate = false
        panel.collectionBehavior = [.canJoinAllSpaces, .fullScreenAuxiliary, .ignoresCycle]
        addTrackingArea(NSTrackingArea(rect: .zero, options: [.inVisibleRect, .activeAlways, .mouseEnteredAndExited], owner: self, userInfo: nil))
        NotificationCenter.default.addObserver(self, selector: #selector(screenChanged), name: NSApplication.didChangeScreenParametersNotification, object: nil)
        screenChanged()
    }

    // 只在有实际摄像头缺口的屏幕左右绘制，不猜测菜单栏高度。
    func area(_ rect: NSRect?) -> NSRect? {
        guard let rect = rect, !rect.isEmpty else { return nil }
        return rect
    }
    var screenWithNotch: NSScreen? {
        NSScreen.screens.first { $0.safeAreaInsets.top > 0 && area($0.auxiliaryTopLeftArea) != nil && area($0.auxiliaryTopRightArea) != nil }
    }
    @objc func screenChanged() {
        reply(screenWithNotch == nil ? "no-screen" : "ready")
        expanded = false
        layoutPanel()
    }
    func update(_ next: Snapshot) {
        snapshot = next
        if let id = selectedID {
            if let index = next.items.firstIndex(where: { $0.id == id }) {
                offset = min(index, max(offset, index - 5))
            } else {
                selectedID = nil
            }
        }
        if next.items.isEmpty { expanded = false; offset = 0 }
        // 是否允许主动展开由拥有应用授权的主进程决定。
        if next.alert && !next.items.isEmpty {
            expanded = true
            if !hovering && selectedID == nil {
                offset = 0
                scheduleClose(4)
            }
        }
        layoutPanel()
    }
    func layoutPanel() {
        guard let screen = screenWithNotch, let left = area(screen.auxiliaryTopLeftArea),
              let right = area(screen.auxiliaryTopRightArea), !snapshot.items.isEmpty else {
            hovering = false
            timeout?.invalidate()
            selectedID = nil
            panel.orderOut(nil)
            return
        }
        offset = min(offset, max(0, snapshot.items.count - 6))
        top = screen.safeAreaInsets.top
        let width = max(right.minX - left.maxX + 88, expanded ? 390 : 0)
        let height = top + (expanded ? CGFloat(min(6, snapshot.items.count)) * 36 + 10 : 0)
        let center = (left.maxX + right.minX) / 2
        let frame = NSRect(x: center - width / 2, y: screen.frame.maxY - height, width: width, height: height)
        if panel.isVisible && panel.frame.maxY == frame.maxY && !NSWorkspace.shared.accessibilityDisplayShouldReduceMotion {
            NSAnimationContext.runAnimationGroup { context in
                context.duration = 0.18
                panel.animator().setFrame(frame, display: true)
            }
        } else {
            panel.setFrame(frame, display: true)
        }
        syncButtons()
        panel.orderFrontRegardless()
        needsDisplay = true
    }
    private func rowFrame(_ row: Int) -> NSRect {
        NSRect(x: 0, y: top + CGFloat(row * 36), width: bounds.width, height: 36)
    }

    override func layout() {
        super.layout()
        syncButtons()
    }

    private func syncButtons() {
        guard !rows.isEmpty, let first = snapshot.items.first else { return }
        let header = rows[0]
        header.frame = NSRect(x: 0, y: 0, width: bounds.width, height: top)
        header.setAccessibilityLabel(expanded ? (selectedID == nil ? "进入会话列表" : "收起会话列表") :
            (snapshot.items.count == 1 ? first.label + "，" + first.state : "展开会话列表，共 " + String(snapshot.items.count) + " 项"))
        header.isHidden = false
        for button in rows.dropFirst() {
            let row = button.tag - 1
            let index = offset + row
            button.isHidden = !expanded || !snapshot.items.indices.contains(index)
            if button.isHidden { continue }
            let item = snapshot.items[index]
            button.frame = rowFrame(row)
            button.setAccessibilityLabel(item.label + "，" + item.state)
        }
    }

    func windowDidResignKey(_ notification: Notification) {
        selectedID = nil
        needsDisplay = true
        if expanded && !hovering { scheduleClose(0.25) }
    }

    private func collapse() {
        timeout?.invalidate()
        selectedID = nil
        expanded = false
        if panel.isKeyWindow { panel.resignKey() }
        layoutPanel()
    }

    func scheduleClose(_ seconds: TimeInterval) {
        timeout?.invalidate()
        timeout = Timer.scheduledTimer(withTimeInterval: seconds, repeats: false) { [weak self] _ in
            guard let self = self, !self.hovering, self.selectedID == nil else { return }
            self.collapse()
        }
    }

    override func mouseEntered(with event: NSEvent) {
        hovering = true
        timeout?.invalidate()
        guard snapshot.hover else { return }
        expanded = true
        layoutPanel()
    }
    override func mouseExited(with event: NSEvent) {
        hovering = false
        if !panel.isKeyWindow { selectedID = nil }
        scheduleClose(0.25)
    }

    private func open(_ item: Item) {
        reply("open:\(item.id)")
        collapse()
    }

    @objc private func activate(_ sender: IslandButton) {
        guard !sender.isHidden, let first = snapshot.items.first else { return }
        if sender.tag == 0 {
            if expanded && selectedID != nil { collapse(); return }
            if !expanded && snapshot.items.count == 1 { open(first); return }
            select(0)
            return
        }
        let index = offset + sender.tag - 1
        guard expanded, snapshot.items.indices.contains(index) else { return }
        open(snapshot.items[index])
    }

    private func select(_ index: Int) {
        guard snapshot.items.indices.contains(index) else { return }
        timeout?.invalidate()
        expanded = true
        selectedID = snapshot.items[index].id
        offset = max(0, min(index, max(offset, index - 5)))
        layoutPanel()
        panel.makeKey()
        panel.makeFirstResponder(self)
        NSAccessibility.post(element: rows[index - offset + 1], notification: .focusedUIElementChanged)
    }

    override func keyDown(with event: NSEvent) {
        guard !snapshot.items.isEmpty else { return }
        let index = snapshot.items.firstIndex { $0.id == selectedID } ?? offset
        if selectedID == nil && [36, 76].contains(event.keyCode) { select(index); return }
        switch event.keyCode {
        case 125: select(min(snapshot.items.count - 1, index + 1))
        case 126: select(max(0, index - 1))
        case 36, 76: if snapshot.items.indices.contains(index) { open(snapshot.items[index]) }
        case 53: collapse()
        default: super.keyDown(with: event)
        }
    }
    override func scrollWheel(with event: NSEvent) {
        guard expanded && event.scrollingDeltaY != 0 else { return }
        selectedID = nil
        offset = max(0, offset + (event.scrollingDeltaY < 0 ? 1 : -1))
        layoutPanel()
    }
    override func draw(_ dirtyRect: NSRect) {
        guard let first = snapshot.items.first else { return }
        NSColor.black.setFill()
        NSBezierPath(roundedRect: bounds, xRadius: 13, yRadius: 13).fill()
        bounds.insetBy(dx: 0, dy: 0).intersection(NSRect(x: 0, y: 0, width: bounds.width, height: 13)).fill()
        let colors: [String: NSColor] = ["等待确认": .systemOrange, "等待回答": .systemYellow, "执行失败": .systemRed, "对话完成": .systemGreen]
        func text(_ value: String, _ x: CGFloat, _ y: CGFloat, _ color: NSColor = .white) {
            (value as NSString).draw(at: CGPoint(x: x, y: y), withAttributes: [.foregroundColor: color, .font: NSFont.systemFont(ofSize: 13, weight: .medium)])
        }
        text("●", 15, top / 2 - 9, colors[first.state] ?? .systemBlue)
        let running = snapshot.items.filter { $0.state == "执行中" }.count
        text(snapshot.count && running > 0 ? (running > 99 ? "99+" : String(running)) : "Pi", bounds.width - 36, top / 2 - 9)
        guard expanded else { return }
        for (i, item) in snapshot.items.dropFirst(offset).prefix(6).enumerated() {
            let frame = rowFrame(i)
            if item.id == selectedID {
                NSColor.selectedContentBackgroundColor.setFill()
                NSBezierPath(roundedRect: frame.insetBy(dx: 6, dy: 1), xRadius: 6, yRadius: 6).fill()
            }
            let y = frame.minY + 9
            NSGraphicsContext.saveGraphicsState()
            NSBezierPath(rect: NSRect(x: 16, y: y, width: bounds.width - 115, height: 24)).addClip()
            text(item.label, 18, y)
            NSGraphicsContext.restoreGraphicsState()
            text(item.state, bounds.width - 85, y, colors[item.state] ?? .systemBlue)
        }
    }
}

let app = NSApplication.shared
app.setActivationPolicy(.accessory)
let island = Island(frame: .zero)
island.install()
DispatchQueue.global().async {
    while let line = readLine() {
        guard let next = try? JSONDecoder().decode(Snapshot.self, from: Data(line.utf8)) else { continue }
        DispatchQueue.main.async { island.update(next) }
    }
    DispatchQueue.main.async { app.terminate(nil) }
}
app.run()
