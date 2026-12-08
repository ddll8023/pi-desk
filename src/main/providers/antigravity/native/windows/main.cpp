// Windows 受控隔离启动器：在 AppContainer、独立 WindowStation 与 Job Object 内启动 agy，fd 3 只回报交接状态。
#define WIN32_LEAN_AND_MEAN
#define NOMINMAX
#include <windows.h>
#include <sddl.h>
#include <userenv.h>
#include <objbase.h>
#include <io.h>

#include <cstdlib>
#include <cwchar>
#include <memory>
#include <string>
#include <vector>

namespace {
constexpr int kStatusFd = 3;
constexpr wchar_t kProfileName[] = L"io.pidesk.desktop.antigravity-sandbox";

enum class LaunchStatus : char { ready = 'R', sandboxUnavailable = 'S', startFailed = 'E' };
enum class LaunchMode { acp, acpSession, login, usage };

struct CloseHandleDeleter {
    void operator()(HANDLE handle) const { CloseHandle(handle); }
};
struct FreeSidDeleter {
    void operator()(PSID sid) const { FreeSid(sid); }
};
struct LocalFreeDeleter {
    void operator()(void* ptr) const { LocalFree(ptr); }
};
struct TaskMemDeleter {
    void operator()(wchar_t* text) const { CoTaskMemFree(text); }
};
struct AttributeListDeleter {
    void operator()(LPPROC_THREAD_ATTRIBUTE_LIST list) const { DeleteProcThreadAttributeList(list); }
};
struct WindowStationDeleter {
    void operator()(HWINSTA winsta) const { CloseWindowStation(winsta); }
};
struct DesktopDeleter {
    void operator()(HDESK desk) const { CloseDesktop(desk); }
};

using OwnedHandle = std::unique_ptr<void, CloseHandleDeleter>;
using OwnedSid = std::unique_ptr<void, FreeSidDeleter>;
using AttributeList = std::unique_ptr<_PROC_THREAD_ATTRIBUTE_LIST, AttributeListDeleter>;
using OwnedWindowStation = std::unique_ptr<HWINSTA__, WindowStationDeleter>;
using OwnedDesktop = std::unique_ptr<HDESK__, DesktopDeleter>;

// 结束专用状态通道后，宿主才开始发送 ACP 帧。
bool report(LaunchStatus status) {
    const auto byte = static_cast<char>(status);
    const bool written = _write(kStatusFd, &byte, 1) == 1;
    _close(kStatusFd);
    return written;
}

int fail(LaunchStatus status) {
    report(status);
    return EXIT_FAILURE;
}

bool isLocalExecutable(const std::wstring& path) {
    return path.size() > 7 && ((path[0] >= L'A' && path[0] <= L'Z') ||
           (path[0] >= L'a' && path[0] <= L'z')) && path[1] == L':' && path[2] == L'\\' &&
           path.find_first_of(L"\"\r\n:", 2) == std::wstring::npos &&
           _wcsicmp(path.c_str() + path.size() - 4, L".exe") == 0;
}

bool parseMode(int argc, wchar_t* argv[], LaunchMode& mode) {
    if (argc == 2) {
        mode = LaunchMode::acp;
        return true;
    }
    if (argc != 3) return false;
    if (wcscmp(argv[2], L"acp") == 0) {
        mode = LaunchMode::acp;
        return true;
    }
    if (wcscmp(argv[2], L"acp-session") == 0) {
        mode = LaunchMode::acpSession;
        return true;
    }
    if (wcscmp(argv[2], L"login") == 0) {
        mode = LaunchMode::login;
        return true;
    }
    if (wcscmp(argv[2], L"usage") == 0) {
        mode = LaunchMode::usage;
        return true;
    }
    return false;
}

const wchar_t* modeArgs(LaunchMode mode) {
    switch (mode) {
        case LaunchMode::acp:
        case LaunchMode::acpSession:
            return L"acp";
        case LaunchMode::login: return L"acp --login";
        case LaunchMode::usage: return L"-p /usage --output-format json";
    }
    return L"acp";
}

// 复用专属系统容器；不改 CLI 安装位置、真实项目或主目录的访问权限。
OwnedSid resolveContainerSid() {
    PSID sid = nullptr;
    HRESULT result = CreateAppContainerProfile(kProfileName, L"pi-desk Antigravity", L"Antigravity ACP",
                                               nullptr, 0, &sid);
    if (result == HRESULT_FROM_WIN32(ERROR_ALREADY_EXISTS)) {
        result = DeriveAppContainerSidFromAppContainerName(kProfileName, &sid);
    }
    return SUCCEEDED(result) ? OwnedSid(sid) : OwnedSid();
}

std::unique_ptr<wchar_t, TaskMemDeleter> resolveContainerHome(PSID sid) {
    LPWSTR sidText = nullptr;
    if (!ConvertSidToStringSidW(sid, &sidText)) return {};
    const std::unique_ptr<void, LocalFreeDeleter> text(sidText);
    PWSTR path = nullptr;
    if (FAILED(GetAppContainerFolderPath(sidText, &path))) return {};
    return std::unique_ptr<wchar_t, TaskMemDeleter>(path);
}

OwnedHandle duplicateStandardHandle(DWORD standardHandle, bool allowCharDevice) {
    const HANDLE source = GetStdHandle(standardHandle);
    const DWORD fileType = GetFileType(source);
    if (fileType != FILE_TYPE_PIPE && !(allowCharDevice && fileType == FILE_TYPE_CHAR)) return {};
    const HANDLE current = GetCurrentProcess();
    HANDLE copy = nullptr;
    if (!DuplicateHandle(current, source, current, &copy, 0, TRUE, DUPLICATE_SAME_ACCESS)) return {};
    return OwnedHandle(copy);
}

// Job 不授予脱离权限，也不把句柄继承给 agy；启动器退出后系统回收进程树。
OwnedHandle createJob() {
    OwnedHandle job(CreateJobObjectW(nullptr, nullptr));
    JOBOBJECT_EXTENDED_LIMIT_INFORMATION limits{};
    limits.BasicLimitInformation.LimitFlags = JOB_OBJECT_LIMIT_KILL_ON_JOB_CLOSE;
    if (!job || !SetInformationJobObject(job.get(), JobObjectExtendedLimitInformation, &limits, sizeof(limits))) {
        return {};
    }
    return job;
}

// 创建独立不可见的 WindowStation 与 Desktop，使 user32.dll 可在隔离内初始化而不接触宿主桌面。
bool createIsolatedDesktop(PSID containerSid, OwnedWindowStation& outWinsta, OwnedDesktop& outDesk, std::wstring& outPath) {
    LPWSTR sidText = nullptr;
    if (!ConvertSidToStringSidW(containerSid, &sidText)) return false;
    const std::unique_ptr<void, LocalFreeDeleter> ownedSidText(sidText);
    const std::wstring sddl = std::wstring(L"D:(A;;GA;;;OW)(A;;GA;;;") + sidText + L")";
    PSECURITY_DESCRIPTOR sd = nullptr;
    if (!ConvertStringSecurityDescriptorToSecurityDescriptorW(sddl.c_str(), SDDL_REVISION_1, &sd, nullptr)) {
        return false;
    }
    const std::unique_ptr<void, LocalFreeDeleter> ownedSd(sd);
    SECURITY_ATTRIBUTES sa{};
    sa.nLength = sizeof(sa);
    sa.lpSecurityDescriptor = sd;
    sa.bInheritHandle = FALSE;

    const HWINSTA prevWinsta = GetProcessWindowStation();
    OwnedWindowStation winsta(CreateWindowStationW(nullptr, 0, WINSTA_ALL_ACCESS, &sa));
    if (!winsta) return false;
    if (!SetProcessWindowStation(winsta.get())) return false;
    OwnedDesktop desk(CreateDesktopW(L"AgyIsolated", nullptr, nullptr, 0, GENERIC_ALL, &sa));
    SetProcessWindowStation(prevWinsta);
    if (!desk) return false;

    wchar_t winstaName[256] = {};
    DWORD needed = 0;
    if (!GetUserObjectInformationW(winsta.get(), UOI_NAME, winstaName, sizeof(winstaName), &needed) || !winstaName[0]) {
        return false;
    }
    outPath = std::wstring(winstaName) + L"\\AgyIsolated";
    outWinsta = std::move(winsta);
    outDesk = std::move(desk);
    return true;
}

// 仅传容器目录及 Windows 运行所需系统目录，不转交宿主环境中的其他配置。
std::wstring isolatedEnvironment(PCWSTR home) {
    wchar_t systemRoot[MAX_PATH];
    const UINT length = GetSystemWindowsDirectoryW(systemRoot, MAX_PATH);
    if (length == 0 || length >= MAX_PATH) return {};
    std::wstring environment;
    const auto append = [&environment](const wchar_t* name, const wchar_t* value) {
        environment.append(name).append(L"=").append(value).push_back(L'\0');
    };
    append(L"APPDATA", home);
    append(L"HOME", home);
    append(L"LOCALAPPDATA", home);
    append(L"SystemRoot", systemRoot);
    append(L"TEMP", home);
    append(L"TMP", home);
    append(L"USERPROFILE", home);
    return environment;
}

// 目标仍挂起时确认 Job 和容器身份，失败时由 Job 析构回收。
bool isIsolated(HANDLE process, HANDLE job, PSID expectedSid) {
    BOOL inJob = FALSE;
    if (!IsProcessInJob(process, job, &inJob) || !inJob) return false;
    HANDLE token = nullptr;
    if (!OpenProcessToken(process, TOKEN_QUERY, &token)) return false;
    const OwnedHandle ownedToken(token);
    DWORD isContainer = 0;
    DWORD size = 0;
    if (!GetTokenInformation(token, TokenIsAppContainer, &isContainer, sizeof(isContainer), &size) || !isContainer) {
        return false;
    }
    size = 0;
    if (GetTokenInformation(token, TokenAppContainerSid, nullptr, 0, &size) ||
        GetLastError() != ERROR_INSUFFICIENT_BUFFER || size < sizeof(TOKEN_APPCONTAINER_INFORMATION)) return false;
    std::vector<BYTE> buffer(size);
    if (!GetTokenInformation(token, TokenAppContainerSid, buffer.data(), size, &size)) return false;
    const auto* info = reinterpret_cast<const TOKEN_APPCONTAINER_INFORMATION*>(buffer.data());
    return info->TokenAppContainer != nullptr && EqualSid(info->TokenAppContainer, expectedSid);
}
}  // namespace

int wmain(int argc, wchar_t* argv[]) {
    const auto statusHandle = reinterpret_cast<HANDLE>(_get_osfhandle(kStatusFd));
    if (statusHandle == INVALID_HANDLE_VALUE || GetFileType(statusHandle) != FILE_TYPE_PIPE ||
        !SetHandleInformation(statusHandle, HANDLE_FLAG_INHERIT, 0)) return EXIT_FAILURE;
    LaunchMode mode = LaunchMode::acp;
    if (argc < 2 || !isLocalExecutable(argv[1]) || !parseMode(argc, argv, mode)) {
        return fail(LaunchStatus::startFailed);
    }

    const auto sid = resolveContainerSid();
    if (!sid) return fail(LaunchStatus::sandboxUnavailable);
    const auto home = resolveContainerHome(sid.get());
    if (!home || !*home.get()) return fail(LaunchStatus::sandboxUnavailable);
    auto environment = isolatedEnvironment(home.get());
    if (environment.empty()) return fail(LaunchStatus::sandboxUnavailable);

    OwnedWindowStation isolatedWinsta;
    OwnedDesktop isolatedDesk;
    std::wstring desktopPath;
    if (!createIsolatedDesktop(sid.get(), isolatedWinsta, isolatedDesk, desktopPath)) {
        return fail(LaunchStatus::sandboxUnavailable);
    }

    const auto input = duplicateStandardHandle(STD_INPUT_HANDLE, mode == LaunchMode::usage);
    const auto output = duplicateStandardHandle(STD_OUTPUT_HANDLE, false);
    const auto error = duplicateStandardHandle(STD_ERROR_HANDLE, false);
    if (!input || !output || !error) return fail(LaunchStatus::sandboxUnavailable);
    HANDLE pipes[] = {input.get(), output.get(), error.get()};
    const auto job = createJob();
    if (!job) return fail(LaunchStatus::sandboxUnavailable);
    HANDLE jobs[] = {job.get()};

    BYTE netSidBuffer[SECURITY_MAX_SID_SIZE];
    DWORD netSidSize = sizeof(netSidBuffer);
    SID_AND_ATTRIBUTES netCapability{};
    SECURITY_CAPABILITIES security{};
    security.AppContainerSid = sid.get();
    if (mode == LaunchMode::acpSession || mode == LaunchMode::login || mode == LaunchMode::usage) {
        if (!CreateWellKnownSid(WinCapabilityInternetClientSid, nullptr, netSidBuffer, &netSidSize)) {
            return fail(LaunchStatus::sandboxUnavailable);
        }
        netCapability.Sid = netSidBuffer;
        netCapability.Attributes = SE_GROUP_ENABLED;
        security.Capabilities = &netCapability;
        security.CapabilityCount = 1;
    }

    SIZE_T bytes = 0;
    if (InitializeProcThreadAttributeList(nullptr, 3, 0, &bytes) ||
        GetLastError() != ERROR_INSUFFICIENT_BUFFER || bytes == 0) return fail(LaunchStatus::sandboxUnavailable);
    std::vector<BYTE> storage(bytes);
    auto* list = reinterpret_cast<LPPROC_THREAD_ATTRIBUTE_LIST>(storage.data());
    if (!InitializeProcThreadAttributeList(list, 3, 0, &bytes)) return fail(LaunchStatus::sandboxUnavailable);
    const AttributeList attributes(list);
    if (!UpdateProcThreadAttribute(list, 0, PROC_THREAD_ATTRIBUTE_SECURITY_CAPABILITIES,
                                   &security, sizeof(security), nullptr, nullptr) ||
        !UpdateProcThreadAttribute(list, 0, PROC_THREAD_ATTRIBUTE_HANDLE_LIST,
                                   pipes, sizeof(pipes), nullptr, nullptr) ||
        !UpdateProcThreadAttribute(list, 0, PROC_THREAD_ATTRIBUTE_JOB_LIST,
                                   jobs, sizeof(jobs), nullptr, nullptr)) return fail(LaunchStatus::sandboxUnavailable);

    STARTUPINFOEXW startup{};
    startup.StartupInfo.cb = sizeof(startup);
    startup.StartupInfo.lpDesktop = const_cast<LPWSTR>(desktopPath.c_str());
    startup.StartupInfo.dwFlags = STARTF_USESTDHANDLES;
    startup.StartupInfo.hStdInput = pipes[0];
    startup.StartupInfo.hStdOutput = pipes[1];
    startup.StartupInfo.hStdError = pipes[2];
    startup.lpAttributeList = list;
    PROCESS_INFORMATION childInfo{};
    std::wstring commandLine = std::wstring(L"\"") + argv[1] + L"\" " + modeArgs(mode);
    const DWORD flags = EXTENDED_STARTUPINFO_PRESENT | CREATE_UNICODE_ENVIRONMENT | CREATE_NO_WINDOW | CREATE_SUSPENDED;
    if (!CreateProcessW(argv[1], commandLine.data(), nullptr, nullptr, TRUE, flags,
                        environment.data(), home.get(), &startup.StartupInfo, &childInfo)) {
        const DWORD code = GetLastError();
        return fail(code == ERROR_FILE_NOT_FOUND || code == ERROR_PATH_NOT_FOUND || code == ERROR_BAD_EXE_FORMAT
                        ? LaunchStatus::startFailed : LaunchStatus::sandboxUnavailable);
    }

    const OwnedHandle process(childInfo.hProcess);
    const OwnedHandle thread(childInfo.hThread);
    if (!isIsolated(process.get(), job.get(), sid.get())) {
        TerminateProcess(process.get(), EXIT_FAILURE);
        return fail(LaunchStatus::sandboxUnavailable);
    }
    if (ResumeThread(thread.get()) != 1) return fail(LaunchStatus::startFailed);
    if (!report(LaunchStatus::ready) || WaitForSingleObject(process.get(), INFINITE) != WAIT_OBJECT_0) return EXIT_FAILURE;
    DWORD exitCode = EXIT_FAILURE;
    return GetExitCodeProcess(process.get(), &exitCode) && exitCode == 0 ? EXIT_SUCCESS : EXIT_FAILURE;
}
