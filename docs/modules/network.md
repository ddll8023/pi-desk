# 网络代理

模块 ID：`network`。返回 [总览](../项目结构文档.md)。

## 职责与入口

负责设置页「网络」分节中代理偏好（自动检测代理设置、手动配置 HTTP 代理、不使用代理）、手动代理地址与不走代理列表的读取、保存和连接测试，并把生效代理交给受管进程与主进程外部请求。入口为设置页常规分组下的「网络」分节，由设置导航按 `network` 标识分发到 `src/renderer/src/network/components/NetworkProxySection.vue`。

本模块不管理操作系统代理本身，也不提供 TUN 或 SOCKS 代理。手动模式只接受不含账号密码的 HTTP(S) 代理地址；代理解析失败、系统返回 DIRECT 或仅 SOCKS 时按无代理处理，不阻断启动。页面不直接读写配置或解释代理协议，读写经固定 IPC 与共享契约校验。

## 专属文件

### 主进程

| 文件 | 用途 |
| --- | --- |
| `src/main/network/manager.ts` | 网络代理偏好的读写编排：启动时从配置初始化运行时、保存成功后切换快照、执行连接测试 |
| `src/main/network/ipc.ts` | 网络代理设置 IPC：读取、保存与连接测试的调用者校验、载荷校验与错误码映射 |

### 契约与桥接

| 文件 | 用途 |
| --- | --- |
| `src/shared/network-api.ts` | 代理模式、偏好、连接测试请求与结果的共享契约，地址与不走代理列表的规范化及跨进程校验 |
| `src/preload/network.ts` | 网络代理域的固定 channel 桥接、普通载荷重建与响应校验 |

### 桌面界面

| 文件 | 用途 |
| --- | --- |
| `src/renderer/src/network/components/NetworkProxySection.vue` | 代理模式单选、手动代理地址与不走代理列表、保存反馈与连接测试面板；处理读取中、读取失败重试和表单校验 |

进程装配与设置页分发由组装层提供；共享运行时文件见 [F-process](shared.md#f-process受管进程与-sdk-公共设施共享) 的 `src/main/network/system-proxy.ts`，本表不重复归属。

## 公共与跨模块引用

- [F-process](shared.md#f-process受管进程与-sdk-公共设施共享)：`src/main/network/system-proxy.ts` 是共享代理运行时；`src/main/shared/pi-paths.ts` 经 `getManagedProxyEnvironment` 为受管子进程注入代理环境，供应商端点探测与远程记忆 API 经 `fetchWithSystemProxy` 发起请求。
- [F-config](shared.md#f-configdesktop-配置混合)：`src/main/config/desktop-config-store.ts` 保存 `networkProxy` 偏好；只读降级时保存失败，不改运行时，也不另建本地存储。
- [F-assembly](shared.md#f-assembly进程与页面组装混合)：`src/main/services.ts` 建立 `NetworkProxyManager`，`src/main/app-lifecycle.ts` 启动时初始化运行时并注册网络代理 IPC，`src/preload/index.ts` 合并网络代理域。
- [应用外壳](app-shell.md)：`src/renderer/src/shell/settings-navigation.ts` 注册「网络」分节与关键词，`SettingsView.vue` 分发到本模块组件，`SettingsNavIcon.vue` 提供对应图标。
- [供应商与认证](providers-auth.md)：`src/main/providers/models-config-manager.ts` 的端点模型探测使用 `fetchWithSystemProxy`。
- [记忆](memory.md)：`src/main/memory/remote-api.ts` 的远程记忆 API 请求使用 `fetchWithSystemProxy`。

## 调用链与数据

- 读取：设置页挂载 → preload `getNetworkProxy` → 主进程读取 IPC → `NetworkProxyManager.read` → `DesktopConfigStore`。页面按返回偏好重建表单；读取失败显示错误与重试，不展示空表单冒充直连。
- 保存：表单按模式校验并组装偏好 → preload `setNetworkProxy` → 主进程保存 IPC → `DesktopConfigStore` 落盘 → 成功后 `applyNetworkProxyPreference` 更新运行时并返回规范化结果。保存失败保留表单并显示原因，运行时与已保存值不变。
- 生效：自动模式优先读取 `HTTP(S)_PROXY` 等环境变量，其次调用 Electron `session.resolveProxy`（覆盖系统代理与 PAC）；手动模式使用指定地址与不走代理列表；关闭模式不使用代理。受管进程在启动时从环境获得代理变量与 `NODE_USE_ENV_PROXY` 开关，主进程外部请求在每次请求前按目标地址解析代理。
- 连接测试：`检查连接…` 使用当前表单偏好和测试地址（可尚未保存）发起请求，任一 HTTP 响应即视为链路可达，返回状态码、耗时与实际使用的代理地址；测试不写配置，也不切换运行时。

## 状态与边界

- 运行中的受管进程不会因保存而被改写启动环境：保存后新启动的会话与后续主进程请求使用新配置，运行中的会话重新加载后生效。
- 自动模式的受管进程代理快照在应用启动或保存偏好时解析；应用运行中更改操作系统代理设置，需要重新保存代理设置或重启应用才会进入受管进程环境。
- 回环、内网与链路本地目标始终不经代理；自动模式下服务端解析为直连的目标同样直连；手动模式的「不使用代理的地址」只影响手动代理请求。
- 代理地址不允许内嵌账号密码；需要代理认证的方案不在本模块支持范围内。SOCKS 与 PAC URL 不作为代理地址接受。
- 保存与连接失败分别返回 `STORAGE_FAILED` 与 `CONNECTION_FAILED`；连接测试失败不改动已保存偏好或当前运行时快照。
