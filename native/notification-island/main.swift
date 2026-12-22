// 展示主进程发送的短标题与状态，临时编号仅用于导航。
import AppKit

struct Item: Decodable {
    let id: Int
    let label: String
    let project: String?
    var rowHeight: CGFloat { project == nil ? 36 : 52 }
    var spokenLabel: String { [label, project, state].compactMap { $0 }.joined(separator: "，") }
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
    private var targetFrame: NSRect?
    private var scrollDistance: CGFloat = 0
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
        if snapshot.items.map(\.id) != next.items.map(\.id) { scrollDistance = 0 }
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
            targetFrame = nil
            scrollDistance = 0
            panel.orderOut(nil)
            return
        }
        offset = min(offset, max(0, snapshot.items.count - 6))
        top = screen.safeAreaInsets.top
        let contentWidth: CGFloat = snapshot.items.count == 1 ? 334 : 390
        let width = max(right.minX - left.maxX + 88, expanded ? contentWidth : 0)
        let height = top + (expanded ? rowsHeight(6) + 9 : 0)
        let center = (left.maxX + right.minX) / 2
        let frame = NSRect(x: center - width / 2, y: screen.frame.maxY - height, width: width, height: height)
        // 动画中的实际 frame 尚未抵达目标，按目标去重但仍更新行内容和读屏标签。
        if !expanded { scrollDistance = 0 }
        if panel.isVisible && targetFrame == frame {
            syncButtons()
            needsDisplay = true
            return
        }
        targetFrame = frame
        if panel.isVisible && panel.frame.maxY == frame.maxY && !NSWorkspace.shared.accessibilityDisplayShouldReduceMotion {
            NSAnimationContext.runAnimationGroup { context in
                context.duration = 0.18
                panel.animator().setFrame(frame, display: true)
            }
        } else {
            panel.setFrame(frame, display: true)
        }
        syncButtons()
        if !panel.isVisible { panel.orderFrontRegardless() }
        needsDisplay = true
    }
    // 面板、绘制和原生按钮共享可见行几何，滚动后从当前偏移重新累计。
    private func rowsHeight(_ count: Int) -> CGFloat {
        snapshot.items.dropFirst(offset).prefix(count).reduce(CGFloat.zero) { $0 + $1.rowHeight }
    }

    private func rowFrame(_ row: Int) -> NSRect {
        NSRect(x: 0, y: top + rowsHeight(row), width: bounds.width, height: snapshot.items[offset + row].rowHeight)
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
            (snapshot.items.count == 1 ? first.spokenLabel : "展开会话列表，共 " + String(snapshot.items.count) + " 项"))
        header.isHidden = false
        for button in rows.dropFirst() {
            let row = button.tag - 1
            let index = offset + row
            button.isHidden = !expanded || !snapshot.items.indices.contains(index)
            if button.isHidden { continue }
            let item = snapshot.items[index]
            button.frame = rowFrame(row)
            button.setAccessibilityLabel(item.spokenLabel)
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
        scrollDistance = 0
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
        if selectedID == nil && [36, 76, 125, 126].contains(event.keyCode) { select(offset); return }
        switch event.keyCode {
        case 125: select(min(snapshot.items.count - 1, index + 1))
        case 126: select(max(0, index - 1))
        case 36, 76: if snapshot.items.indices.contains(index) { open(snapshot.items[index]) }
        case 53: collapse()
        default: super.keyDown(with: event)
        }
    }
    override func scrollWheel(with event: NSEvent) {
        guard expanded && snapshot.items.count > 6 else { return }
        let delta = -event.scrollingDeltaY
        if event.phase == .began || event.phase == .cancelled || delta * scrollDistance < 0 {
            scrollDistance = 0
        }
        guard delta != 0 else { return }
        var next = offset
        let last = snapshot.items.count - 6
        let step = delta > 0 ? 1 : -1
        if event.hasPreciseScrollingDeltas {
            // 触控板按实际移出或移入的行高累计，惯性事件沿用本次手势余量。
            scrollDistance += delta
            while (0...last).contains(next + step) {
                let height = snapshot.items[step > 0 ? next : next - 1].rowHeight
                guard abs(scrollDistance) >= height else { break }
                scrollDistance -= CGFloat(step) * height
                next += step
            }
            if !(0...last).contains(next + step) { scrollDistance = 0 }
        } else {
            scrollDistance = 0
            next = min(last, max(0, next + step))
        }
        guard next != offset else { return }
        selectedID = nil
        offset = next
        layoutPanel()
    }
    override func draw(_ dirtyRect: NSRect) {
        guard let first = snapshot.items.first else { return }
        NSColor.black.setFill()
        let radius: CGFloat = expanded ? 22 : 13
        NSBezierPath(roundedRect: bounds, xRadius: radius, yRadius: radius).fill()
        NSRect(x: 0, y: 0, width: bounds.width, height: radius).fill()
        let colors: [String: NSColor] = ["等待确认": .systemOrange, "等待回答": .systemYellow, "执行失败": .systemRed, "对话完成": .systemGreen]
        if !expanded {
            (colors[first.state] ?? NSColor.systemBlue).setFill()
            NSBezierPath(ovalIn: NSRect(x: 16, y: top / 2 - 3.5, width: 7, height: 7)).fill()
            let running = snapshot.items.filter { $0.state == "执行中" }.count
            let count = snapshot.count && running > 0 ? (running > 99 ? "99+" : String(running)) : "Pi"
            let badge = NSAttributedString(string: count, attributes: [
                .font: NSFont.monospacedDigitSystemFont(ofSize: 12, weight: .medium), .foregroundColor: NSColor.white
            ])
            badge.draw(at: NSPoint(x: bounds.width - 16 - badge.size().width, y: (top - badge.size().height) / 2))
            return
        }
        let style = NSMutableParagraphStyle()
        style.lineBreakMode = .byTruncatingTail
        func drawLine(_ value: String, _ rect: NSRect, _ font: NSFont, _ color: NSColor) {
            (value as NSString).draw(in: rect, withAttributes: [.font: font, .foregroundColor: color, .paragraphStyle: style])
        }
        for (i, item) in snapshot.items.dropFirst(offset).prefix(6).enumerated() {
            let frame = rowFrame(i)
            if item.id == selectedID {
                NSColor(white: 1, alpha: 0.13).setFill()
                NSBezierPath(roundedRect: frame.insetBy(dx: 10, dy: 1), xRadius: 11, yRadius: 11).fill()
            }
            let status = NSAttributedString(string: item.state, attributes: [
                .font: NSFont.systemFont(ofSize: 12, weight: .medium),
                .foregroundColor: colors[item.state] ?? NSColor.systemBlue
            ])
            let right = frame.maxX - 19 - status.size().width
            status.draw(at: NSPoint(x: right, y: frame.midY - status.size().height / 2))
            let title = NSRect(x: 19, y: frame.minY + 8, width: max(0, right - 33), height: 20)
            drawLine(item.label, title, .systemFont(ofSize: 14, weight: .medium), .white)
            if let project = item.project {
                drawLine(project, NSRect(x: 19, y: frame.minY + 29, width: title.width, height: 17),
                         .systemFont(ofSize: 11), NSColor(white: 0.68, alpha: 1))
            }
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
