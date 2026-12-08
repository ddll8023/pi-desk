// 仅在独立 App Sandbox 内交接给官方 agy。标准输入输出留给 ACP，fd 3 只传启动状态。
import Darwin
import Dispatch
import Foundation
import Security

private let statusFd: Int32 = 3

private enum LaunchStatus: UInt8 {
    case ready = 0x52                // R
    case sandboxUnavailable = 0x53   // S
    case startFailed = 0x45          // E
}

@discardableResult
private func sendStatus(_ status: LaunchStatus) -> Bool {
    var byte = status.rawValue
    while true {
        let count = Darwin.write(statusFd, &byte, 1)
        if count == 1 { return true }
        if count != -1 || errno != EINTR { return false }
    }
}

private func fail(_ status: LaunchStatus) -> Never {
    sendStatus(status)
    Darwin.exit(EXIT_FAILURE)
}

private enum LaunchMode: String {
    case acp
    case acpSession = "acp-session"
    case login
    case usage

    var childArguments: [String] {
        switch self {
        case .acp, .acpSession: return ["acp"]
        case .login: return ["acp", "--login"]
        case .usage: return ["-p", "/usage", "--output-format", "json"]
        }
    }

    var requiresNetwork: Bool {
        switch self {
        case .acp: return false
        case .acpSession, .login, .usage: return true
        }
    }
}

/// 检查自身签名权限及容器，并确认无法打开宿主可访问的容器外目录。不枚举目录内容。
private func isolatedHome(hostHome: String, requireNetwork: Bool) -> String? {
    guard let task = SecTaskCreateFromSelf(nil),
          (SecTaskCopyValueForEntitlement(task, "com.apple.security.app-sandbox" as CFString, nil) as? Bool) == true,
          let bundleId = Bundle.main.bundleIdentifier else { return nil }
    if requireNetwork {
        guard (SecTaskCopyValueForEntitlement(task, "com.apple.security.network.client" as CFString, nil) as? Bool) == true else {
            return nil
        }
    }

    let library = URL(fileURLWithPath: hostHome).appendingPathComponent("Library", isDirectory: true)
    let expectedHome = library.appendingPathComponent("Containers/\(bundleId)/Data").standardizedFileURL.path
    let sandboxHome = URL(fileURLWithPath: NSHomeDirectory()).standardizedFileURL.path
    guard sandboxHome == expectedHome else { return nil }

    let hostDirectory = library.appendingPathComponent("Application Support", isDirectory: true).path
    if let directory = opendir(hostDirectory) {
        closedir(directory)
        return nil
    }
    guard errno == EACCES || errno == EPERM else { return nil }
    return sandboxHome
}

// 启动状态由本进程发送；不把 fd 3 传给 agy。
let statusFlags = fcntl(statusFd, F_GETFD)
guard statusFlags != -1, fcntl(statusFd, F_SETFD, statusFlags | FD_CLOEXEC) != -1 else {
    fail(.sandboxUnavailable)
}
let arguments = CommandLine.arguments
guard arguments.count == 3 || arguments.count == 4, arguments[1].hasPrefix("/"), arguments[2].hasPrefix("/") else {
    fail(.startFailed)
}
let modeRaw = arguments.count == 4 ? arguments[3] : "acp"
guard let mode = LaunchMode(rawValue: modeRaw) else { fail(.startFailed) }
guard let home = isolatedHome(hostHome: arguments[2], requireNetwork: mode.requiresNetwork) else { fail(.sandboxUnavailable) }

// Foundation Process 直接启动的子进程继承本启动器的 App Sandbox。
let child = Process()
child.executableURL = URL(fileURLWithPath: arguments[1])
child.arguments = mode.childArguments
child.currentDirectoryURL = URL(fileURLWithPath: home, isDirectory: true)
child.environment = ["HOME": home]
child.standardInput = FileHandle.standardInput
child.standardOutput = FileHandle.standardOutput
child.standardError = FileHandle.standardError

// Process 可创建独立进程组；宿主终止启动器时，启动器也回收自己的子进程。
let lifecycle = DispatchQueue(label: "io.pidesk.desktop.antigravity-sandbox.lifecycle")
var stopping = false

/// 只在生命周期队列调用，避免与启动交接并发。
func stopChild() {
    guard !stopping else { return }
    stopping = true
    guard child.isRunning else { Darwin.exit(EXIT_FAILURE) }
    let pid = child.processIdentifier
    let target = getpgid(pid) == pid ? -pid : pid
    Darwin.kill(target, SIGTERM)
    lifecycle.asyncAfter(deadline: .now() + .seconds(1)) {
        // 独立组可能在 agy 退出后仍有成员；否则只终止仍运行的直接子进程。
        if target < 0 || child.isRunning { Darwin.kill(target, SIGKILL) }
        Darwin.exit(EXIT_FAILURE)
    }
}

let termination = DispatchSource.makeSignalSource(signal: SIGTERM, queue: lifecycle)
// 捕获而不是忽略 SIGTERM；exec 会恢复捕获信号的默认处理。
_ = Darwin.signal(SIGTERM, { _ in })
termination.setEventHandler { stopChild() }
termination.resume()

lifecycle.sync {
    do {
        try child.run()
    } catch {
        fail(.startFailed)
    }
    let announced = sendStatus(.ready)
    Darwin.close(statusFd)
    if !announced { stopChild() }
}
child.waitUntilExit()
lifecycle.sync {
    if !stopping { Darwin.exit(child.terminationStatus) }
}
// 已请求停止时，让回收计时器结束整个启动器，而不是随 agy 提前退出。
dispatchMain()
