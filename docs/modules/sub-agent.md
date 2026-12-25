# 子代理

模块 ID：`sub-agent`。返回 [总览](../项目结构文档.md)。

## 职责与入口

把可独立完成的工作交给隔离子代理执行，并在主对话里给出归属、取消、失败与用量的所有者。入口是宿主内联扩展 `src/sdk-host/sub-agent/delegation-extension.ts` 注册的 `delegate_subagent` 工具，模型可调用、用户不直接触发。同一消息内的多次委派调用并行执行；批内并发上限取会话授权时固定的子代理策略（设置页「最大并发子代理数」，默认 3、范围 1–6），多个调用各自独立计数。

委派入口支持内置任务与动态专业角色（`custom`），类型及结果契约见 `src/shared/sub-agent-types.ts`。扩展由宿主在装配时注入子进程入口、技能目录、写入守卫路径与取消控制端，不从资源目录按文件路径加载；对应规范正文取自随包技能 `resources/agent/skills/sub-agent-*/SKILL.md`。委派时机由系统提示的产品工具分段（`src/sdk-host/product-tools-hint.ts`）与工具自身的类型描述共同承载；子代理规范只供子进程按目录读取，不进入主会话技能列表（清单里以 `subAgentOnly` 标记）。

动态角色须提供单行显示名。主代理可指定当前会话已加载的受信 Skill 及其 `agents/` 下的角色，或直接提供临时职责，两者互斥。宿主按 SDK 选定的入口核对来源并注入角色正文，不将整套技能目录挂载给动态角色。角色返回摘要、Markdown 正文、依据和未决项，不直接写文件。

会话可以派子代理，委派只有一层：子代理侧不加载主会话的产品工具时机段，也不继承主会话的提示上下文。

## 执行与隔离

每次委派为独立子进程：`out/sdk-host/pi-cli.mjs --mode json`，经 `ELECTRON_RUN_AS_NODE` 让 Electron 二进制以 Node 模式启动。能力边界由进程参数强制，不是提示词劝阻：

- `--tools` 白名单：只读任务为 `read/batch_read/grep/find/ls`，调研任务和显式开启联网的动态角色另加 `web_search/fetch_content/get_search_content/source_check`，文档任务另加 `edit/write`（其中 `batch_read` 由通用运行守卫提供，守卫缺失时自动剔除）；
- `--no-extensions --no-skills --no-prompt-templates --no-context-files --no-mcp`：关闭自动装载的扩展、技能、提示模板、上下文文件和 MCP；仅 `review` 与 `research` 通过 `collectSkillSources` 与主会话同源以 `--skill` 显式挂载可用规范技能（未受信项目不挂载项目技能，`subAgentOnly` 规范仍不入技能列表），`query` 与 `document` 不挂载无关外部技能以压低初始上下文；子代理会话不写入产品会话记录，而是落在任务级临时目录（`--session-dir`），首次启动不传 `--session-id`，输出校验失败续跑时用 `--continue`，任务结束即删除；通用运行守卫可用时，各任务以 `-e` 显式加载通用运行守卫 `out/sdk-host/sub-agent-runtime-guard.mjs`（提供只读 `batch_read`、同参数重复调用拦截、二进制文档拒绝，以及软截止/探索步数上限阻断：进入结论收敛态后取消自动压缩、关闭思考并注入一次收敛指令，硬截止时中止流式输出）；文档任务额外以 `-e` 显式加载写入守卫；需要联网的任务以 `-e` 显式加载 `pi-web-access`（优先随包内置目录，缺失时回退产品 agent 目录中的 npm 副本），入口缺失时直接返回 `web_unavailable`，不降级成只读本地的调研；
- 子进程没有委派工具，因此不能递归委派；不下发 `bash`。

模型和思考程度分别继承，不按任务类型区分。模型取子代理默认模型，未设置时用发起委派时的当前会话模型。思考程度取子代理默认档位，包括显式关闭；未设置默认档位（`null`）时继承发起委派时的当前主会话思考程度，并受上限约束（默认上限 `medium`，小窗口模型上限 `low`），统一通过 `--thinking` 传入，Pi 按实际模型能力适配。批内并发上限同样在设置页配置，随会话授权下发，在宿主侧收敛到批内任务数上限。配置入口见[供应商与认证](providers-auth.md#调用链与数据所有者)。

任务说明由规范正文、本次请求 JSON 与输出要求组成，不注入父会话历史。预算按实测设定并写入请求约束，具体取值见 `TASK_PROFILES`（`src/sdk-host/sub-agent/delegation-extension.ts`）。

## 失败分类与重试

任务级失败只在「无写入且无有效结论」时自动重试一次，与原任务共享同一时间预算（用剩余预算启动子进程，预算不足则不重试）；模型与传输层的瞬时错误仍由 Pi 自身的 `settings.retry` 在子进程内重试，宿主不重复承担。

- 可重试：输出不可解析或不合输出契约（`invalid_output`）时，在同一临时会话上续跑一轮，把具体校验失败原因作为新消息回给子代理，只要求修正输出、不重复已有工具调用；子进程未能启动或异常退出（`subprocess_error`）时，以原任务说明重跑一次。
- 不重试：模型终态失败（`model_error`：子进程内 `stopReason` 为 `error`/`aborted`/`length`，无结论可修，错误信息带该停止原因与模型侧说明）、用户取消（`cancelled`）、输出超限（`output_exceeded`）、超时（`timeout`，预算已耗尽）、`model_unavailable`/`skill_missing`/`role_unavailable`/`web_unavailable`，以及子代理自报的 `status: error|partial`。
- `invalid_output` 的失败原因只取子进程 stderr 中的真实错误行；Pi CLI 的 `Warning:` 启动告警不算失败原因。未产出最终文本时，文案附带 `stopReason`、已完成的工具调用数与最后一次工具，便于区分提前收尾还是被截断。超时文案另附已读文件清单与最近叙述；被运行守卫拦截的工具调用标为 `blocked`（非工具故障）。
- 任何已有写入（`writes` 非空）的任务不自动重试；重试后仍失败（取消除外）的 `error.message` 带尝试次数与首次失败原因；自报 `error`/`partial` 时保留子代理给出的 `error.code` 与 `message`。

## 批次与并行

一次委派可带多个互相独立的任务（`tasks[]`），批内每个任务是独立子进程、独立预算、独立结论，并发数有上限（设置页配置，见「职责与入口」）。快照以任务数组交付，部分失败不影响其他任务的结论。同批两个文档任务在目标文件冲突时在派发阶段直接拒绝，同目录下的不同文件可以并行；冲突判定只看 `target_file`，不按目录范围字符串比较。

审查任务的两种形态：维度之间不并行，单个 review 任务按 `dimensions` 顺序逐项审，跨维度重复的问题只记一条；需要维度级并行时，把维度拆成同一批里的多个任务。

```json
{ "subagent_type": "review", "objective": "审查登录接口重写",
  "payload": { "code_to_review": "...",
               "dimensions": ["security", "performance", "convention", "logic"],
               "related_files": ["src/auth.ts"] } }
```

```json
{ "tasks": [
  { "subagent_type": "review", "objective": "审查登录接口重写：security",
    "payload": { "code_to_review": "...", "dimensions": ["security"], "related_files": ["src/auth.ts"] } },
  { "subagent_type": "review", "objective": "审查登录接口重写：logic",
    "payload": { "code_to_review": "...", "dimensions": ["logic"], "related_files": ["src/auth.ts"] } } ] }
```

拆分的代价：`code_to_review` 按任务重复传输，用量按任务分别计入，跨维度重复的问题会在各任务里各报一次，任务数受批内上限约束。

规范核对不单列维度：`convention` 维度可按需读取子代理挂载的规范 Skill；`payload.standards` 给出额外或特定条款时同样逐条对照，`finding.reference` 记条款出处；条款不符按 `warning`/`info` 记，不改变 `pass` 判定（仍只看有无 `critical`）。

## 文档写入边界

- 产品级硬上限：`docs/` 下的路径与仓库根 `README.md`。
- 任务级 `write_scope`（1–8 项）只能是该上限的子集，`payload.target_file` 必须已在其中；越界在派发阶段即判 `invalid_payload`，不启动子进程。
- 写入由守卫扩展 `src/sdk-host/sub-agent/write-guard.ts` 在子进程内执行：拦截 `write`/`edit`，按解析后的真实路径比对允许范围，范围缺失、格式非法或路径无法解析一律阻断，不按默认放行兜底。
- 守卫随宿主构建产出为独立入口 `out/sdk-host/sub-agent-write-guard.mjs`，不进入产品资源包，主会话不加载它。

## 可观察性与契约

子进程以 JSONL 事件流输出，扩展据此生成有界快照：对话时间线（assistant 叙述与工具调用按发生顺序交错，工具输出正文不进入快照）、工具活动、真实用量、终态与结论，另有实际写入的文件路径。超时与阻断时随结果带回已读文件清单与最近叙述，供主代理判断进度。快照另记 `attemptCount`（已启动的执行次数）与 `lastRetryReason`（最近一次触发重试的失败原因）：重试时尝试次数递增、原因保留，成功时也不抹掉；历史记录缺这两个字段时归一为 1 与 null。用量跨尝试累计，不因重试丢掉首次尝试的消耗。快照在运行中随工具开始/结束与 assistant 消息结束推送、结束时随最终结果交付，两处都写入 `details.subAgents`，一个数组元素对应一项任务。模型流式增量不逐次推送，按固定节拍（`PROGRESS_HEARTBEAT_MS`）补一次心跳，快照里的 `lastEventAt` 因此持续前进：渲染层靠它把「父代理在等子进程」与「子代理没有输出」分开，不会把委派任务误判成停滞；子代理真的没有事件时不发心跳，停滞提醒仍然成立。契约与上限在 `src/shared/sub-agent-view.ts`；历史记录没有对话时间线与 `lastEventAt` 时分别归一为空数组与 null，快照仍可展示。宿主投影只从 `details.subAgents` 读取并重新校验一次，历史记录里只有单个 `details.subAgent` 的卡片归一为单元素数组。

页面在发生委派的位置渲染入口行 `SubAgentCard.vue`：给出一行摘要（任务类型或派发时的角色名、目标、状态、调用数、尝试次数与耗时），多次尝试时把尝试次数显示在行内；批内多任务另加一行汇总，部分完成单独计数。点击后在 `SubAgentDialog.vue` 的弹窗里读一次委派的执行报告：弹窗顶部锚定并锁定高度，头部给身份、状态、尝试次数、耗时与用量，批次条固定在头部下方，同名项标注批内位置，只有主体滚动；主体按过程优先排列任务目标、执行过程、结论、上次重试说明、未完成原因或错误、未解决事项、写入文件。执行过程按轮次分组——每轮是一条助手叙述加它发起的工具调用，轮头给意图与规模，默认只展开当前轮，轮内工具行以中文类别、等宽目标与右端耗时呈现，被运行守卫拦截的工具行标「已拦截」；没有对话时间线的历史快照降级为工具活动列表。关闭弹窗不中断执行，停止仍走单项取消。子任务自报部分成果或超时时已有写入，均以 `partial`（部分完成）结束，保留已有信息并记录结束时间。批次整体返回 `partial` 也可能是成功与失败混合，不改变各项的终态。

任务状态用专用契约表达，不复用工具的展示字段：两者的生命周期不同。扩展将空白摘要归一为 `null`，避免空串导致整项快照校验失败。委派结束时，宿主按任务标识合并最终结果与已有快照；仍无有效终态的在途项保留执行记录，标为失败（`missing_result`），不据此推断进程已退出。已结束的委派不再接受迟到的开始或进度事件。

## 单项取消

后台运行条与执行弹窗都先确认，再按任务标识发起取消（`RUNTIME_SUB_AGENT_CANCEL_CHANNEL`）。主进程核对运行实例与绑定，宿主按当前绑定的登记表转发给匹配的任务。全部未命中时返回失败，页面就地显示原因；部分命中时只处理命中项，不中断当前轮或其他任务。

任务在首次发布快照前登记。排队时取消直接标为已中断，不启动子进程；运行中取消先发送 `SIGTERM`，等待 `FORCE_KILL_GRACE_MS` 后仍未收敛再发送 `SIGKILL`。重试间隙（上一次子进程已结束、下一次尚未启动）到达的取消按已中断收敛，不再启动下一次尝试。请求成功只表示已转发，页面在中止过程中禁用重复操作，终态以工具快照为准。

## 专属文件

| 文件 | 用途 |
| --- | --- |
| `src/sdk-host/sub-agent/delegation-extension.ts` | 委派工具注册、任务校验、子进程装载与事件流快照、任务级重试、批次调度与定向取消 |
| `src/sdk-host/sub-agent/custom-role.ts` | 动态角色来源校验、受信入口及角色文件解析 |
| `src/sdk-host/sub-agent/control.ts` | 取消登记表：按任务标识登记与注销取消入口 |
| `src/sdk-host/sub-agent/runtime-guard.ts` | 子代理通用运行守卫：只读 `batch_read`、重复调用拦截、二进制文档拒绝、软收敛结论收敛态与硬截止中止 |
| `src/sdk-host/sub-agent/write-guard.ts` | 文档写入守卫扩展：按绝对路径范围拦截 `write`/`edit` |
| `src/shared/sub-agent-view.ts` | 执行快照契约（活动阶段含 `blocked`）、字段上限与跨进程校验 |
| `src/shared/sub-agent-types.ts` | 任务与结果类型、角色名称归一化、文档写入产品上限 |
| `src/renderer/src/sessions/components/SubAgentCard.vue` | 子任务入口行：单项与批次共用，点击打开执行弹窗 |
| `src/renderer/src/sessions/components/SubAgentDialog.vue` | 执行弹窗：轮次过程、结论、写入、用量与单项停止 |

## 公共与跨模块引用

- [会话与聊天](sessions-chat.md)：工具执行投影携带快照，页面据此渲染卡片；子代理用量单列进会话用量与跨会话统计。
- [公共记录](shared.md#f-runtime-state综合-runtime-状态混合)：运行时通道与请求校验承载单项取消。
- 随包技能 `resources/agent/skills/sub-agent-*` 与 `resources/agent/bundle.json` 的技能声明。

## 状态与边界

- 归属是隐式的：子任务生命周期等于这次工具调用的生命周期，父级中断经工具 `signal` 收敛全部在途子进程，会话关闭与宿主退出时扩展主动终止在途子进程。没有主进程父子登记表，因此没有排队、没有跨调用归属，也不支持子任务脱离工具调用继续运行。
- 记录随会话走：快照作为工具结果的一部分进入会话记录，不另建独立存储，没有保留策略与访问边界；记录缺失时卡片降级为普通工具结果。
- 用量单列：子代理是另起的模型调用，其用量在会话用量与日统计各计一次，不与父会话累计混算；日统计不按模型拆分。一次委派会跑多轮（含重试的各个尝试），快照里的用量是本次运行所有轮次之和（已完成轮累计 + 进行中轮的最新值）；供应商在流式阶段尚未上报时 `usage` 三段全零，这种占位值按未上报处理，快照里不写 0。
- 子进程是故障域隔离，不是文件隔离：与父会话操作同一份工作区，不构成 OS 沙箱；关闭扩展的代价是不继承宿主的安全钩子与供应商装配。
- 结果要过结构校验：状态取值、类型与任务标识一致、按类型必备的结论结构都必须满足；无写入的输出校验失败先按重试规则续跑/重跑一次，仍失败才判 `invalid_output`；模型终态失败（`model_error`）直接报出真实停止原因，不重试。超时先收回子进程再返回结果：SIGTERM 未生效则强杀，强杀后仍收不到退出事件就按已终止收敛；结果带回工具调用次数、最后一次工具、已写入文件、收回方式与退出码；文档任务写入已生效时返回 `partial`，由主代理先核对文件现状再决定是否重试。
