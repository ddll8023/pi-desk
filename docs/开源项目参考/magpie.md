# Magpie

返回 [开源项目参考](README.md)。本文记录 `yetone/magpie` 的公开能力及可借鉴之处，不是 pi-desk 的开发设计。

## 基本信息

| 项 | 说明 |
| --- | --- |
| 仓库 | [yetone/magpie](https://github.com/yetone/magpie) |
| 定位 | 本地模型网关，将模型订阅、API Key 和本地模型提供给多个 Agent 客户端 |
| 官方文档 | [集成文档](https://github.com/yetone/magpie/blob/main/docs/integrating.md) |
| 发布 | [GitHub Releases](https://github.com/yetone/magpie/releases)；当前最新标签与仓库统计未在本文核实 |

### 名词约定

| 术语 | 对方原文 | 含义 |
| --- | --- | --- |
| 供应商 | Provider | 网关连接的上游模型来源 |
| 路由组 | Routing group | 按策略选择候选目标的一组入口 |
| 备用模型 | Fallback model | 当前候选无法继续时可尝试的其他模型 |

## 许可证与技术栈

根目录 [LICENSE](https://github.com/yetone/magpie/blob/main/LICENSE) 为 MIT：允许修改、分发和复用根许可覆盖的代码，须保留版权及许可声明。子目录与第三方依赖的许可未逐项核实；代码许可不等于上游订阅允许第三方转发。

[go.mod](https://github.com/yetone/magpie/blob/main/go.mod) 声明 Go 与 Wails 依赖：Go 承担网关逻辑，Wails 用于桌面外壳。官方 README 说明供应商插件通过 Bun 运行；这些技术栈不构成 pi-desk 侧的依赖要求。

## 界面截图

官方截图的原始直链未核实，本文不引用截图。

## 能力清单

下表按官方 README、集成文档和源码入口归纳，不是官方完整功能清单。

| 类别 | 已有能力与边界 |
| --- | --- |
| 网关 | 多个客户端共用本地入口，可查询网关公开的模型；官方集成文档列有 OpenAI、Anthropic 和 Gemini 接口，逐协议、逐模型的转换覆盖未核实 |
| 供应商 | 支持订阅、API Key 和本地模型；官方说明可发现部分本机客户端的登录信息，供应商插件也可提供登录、模型枚举与请求处理 |
| 路由 | 支持同供应商账户候选、路由组与备用模型；源码说明回复已经开始发送后不再切换候选 |
| 客户端集成 | Pi 客户端适配涉及 `enabledModels`；用 Pi package 扩展 Magpie 的供应商是另一条路径，不等于配置 Pi 客户端 |

## 与本项目的对照

| 分级 | 能力 | 关键差异 |
| --- | --- | --- |
| 部分重合 | 模型入口与模型发现 | pi-desk 配置自定义供应商并探测其 `/models`；Magpie 是对外提供模型目录和转发请求的一方。二者分别是客户端与网关，不是替代关系 |
| 对方独有 | 集中管理上游认证与网关转发 | Magpie 持有上游认证并代表多个客户端调用供应商；pi-desk 当前供应商入口不提供共享转发地址 |
| 对方独有 | 账户候选、路由组与备用模型 | Magpie 在网关侧选取后续候选；现有 pi-desk 自定义供应商入口不承担这套路由职责 |

自定义 Base URL 是可用的接入点，不代表两者已经集成。Magpie 对 Pi 的适配也不能证明它会配置 pi-desk 的独立 agent 目录。

## 可借鉴方向

| 方向 | 可行性与代价 | 源码参考与边界 |
| --- | --- | --- |
| 上游认证与客户端接入分离 | 中：需独立网关进程和凭据管理；客户端不必复制上游凭据 | [官方集成文档](https://github.com/yetone/magpie/blob/main/docs/integrating.md)说明供应商插件的登录、模型枚举与请求处理边界；凭据存储实现未核实 |
| 对外模型目录与上游映射分离 | 中：需由网关维护模型映射；pi-desk 可复用现有模型拉取入口 | [集成文档](https://github.com/yetone/magpie/blob/main/docs/integrating.md)与 [Pi 适配](https://github.com/yetone/magpie/blob/main/internal/agent/pi.go) 可用于区分网关目录与客户端筛选；内部映射结构未核实 |
| 保留流式转发的失败边界 | 中：需在转发层区分首段输出前失败和输出中断 | [备用模型源码](https://github.com/yetone/magpie/blob/main/internal/gateway/fallback.go) 可参考已发内容后不可透明切换的边界；逐协议的错误格式未核实 |

账户池和自动切换作为对照保留，不纳入拟议插件首版；不建议照搬修改 Pi `enabledModels` 的集成方式。

## 信息来源

- 上游：[README](https://github.com/yetone/magpie/blob/main/README.md)、[集成文档](https://github.com/yetone/magpie/blob/main/docs/integrating.md)、[LICENSE](https://github.com/yetone/magpie/blob/main/LICENSE)、[go.mod](https://github.com/yetone/magpie/blob/main/go.mod)、[客户端适配](https://github.com/yetone/magpie/blob/main/internal/agent/pi.go)、[备用模型源码](https://github.com/yetone/magpie/blob/main/internal/gateway/fallback.go)。
- pi-desk：[自定义供应商配置与 `fetchEndpointModels` 探测逻辑](../../src/main/providers/models-config-manager.ts)。
