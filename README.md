# dsh-customs-doc-check

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![DSH plugin](https://img.shields.io/badge/dsh--plugin-✅-green)](https://github.com/topics/dsh-plugin)

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0`（已适配 `0.4.1-alpha.1` PTC 默认模式） · Node `^24.22.3 || >=26.13.1` · 纯离线本地只读插件
<!-- /automd:compat -->

<!-- automd:npm-downloads -->
> npm 累计下载量：**6,287**（2026-10-07 至 2026-12-21，[官方 API 核验](https://api.npmjs.org/downloads/point/2026-10-07:2026-12-21/dsh-customs-doc-check)；npm 官方口径，含 CI/镜像/爬虫）
<!-- /automd:npm-downloads -->

## 简介

`dsh-customs-doc-check` 是一款面向进出口企业与报关单证复核场景的 DeepSeek Harness（DSH）纯离线规则核验插件，用于检查 JSON 或 YAML 格式报关单台账的字段完整性与内部一致性。插件内置 7 条可配置规则（`CD-001` 至 `CD-007`），覆盖商品名称/金额缺失、10 位商品编号（HS 编码）格式、3 位大写币制代码、单证编号重复、毛重/净重倒挂、未来申报日期及模板占位符残留等问题，并自动将中英文常见列名归一化到 17 个标准字段。

![dsh-customs-doc-check 工具卡片截图](docs/assets/dsh-customs-doc-check-tool-card-2026-12-13.png)

## 快速上手

### 1. 安装插件

```bash
dsh plugin --profile <name> add dsh-customs-doc-check
```

### 装完后第一句试试

> 用自带样例跑一次这项检查，告诉我发现了几条问题、分别是什么级别。

*(自带样例路径：`samples/quickstart/input/CD-001-unsafe.json`，零准备直接可测)*


或从 Git 通道安装最新主干版本：

```bash
dsh plugin --profile <name> add github:PerryLink/dsh-customs-doc-check
```

### 2. 运行离线快速验证

仓库附带最小故障样例 `samples/quickstart/input/CD-001-unsafe.json`，可直接通过离线脚本复现 `CD-001` 告警：

```bash
node samples/quickstart/run.mjs --check
```

预期输出摘要为 `1 issue(s) — error 0, warn 1, info 0`（`skipped: 0`）。

**首跑对话示例**：*「用 `dsh-customs-doc-check` 核验 `samples/quickstart/input/CD-001-unsafe.json`，列出命中的规则编号、异常字段与修复建议。」*

![快速上手运行截图](docs/assets/quickstart.png)

### 3. 在 DSH 会话中调用

向 DeepSeek Harness 发送自然语言指令即可触发 `customs_doc_check` 工具：

```text
请用 customs_doc_check 核查 samples/quickstart/input/CD-001-unsafe.json 这份报关单台账。
```


### 从 DSH Desktop 市场安装

所有 PerryLink 插件均可在 DSH Desktop 内置市场中浏览：**市场 → 来源 → 添加来源 → 粘贴** `https://perrylink-dsh-catalog.perrylink.workers.dev/catalog-source.json` **→ 选中**。安装仍需通过市场的 npm 身份校验与你的确认。

## 核心能力

- **7 条可配置报关单证规则（`CD-001`–`CD-007`）**：围绕品名/金额必填、10 位 HS 编码格式、ISO/国标 3 位大写币制代码、单证编号唯一性、毛重不小于净重、申报日期合法性（非未来日期且允许申报前留空）以及品名占位符残留提供结构化提示。
- **中英文表头自动归一化**：兼容中英文及常见缩写列名，统一映射至 17 个规范字段（详见 [docs/configuration.md](docs/configuration.md)）。
- **带单位重量解析与跳过统计**：支持解析如 `12.5KGS` 等带单位重量数值；缺少毛重或净重的记录自动跳过，并在无可比对记录时标记规则为 `skipped`。
- **外部 YAML 规则覆盖与精细过滤**：支持通过 `rulesFile` 替换默认规则文件，或通过 `onlyRules` / `disabledRules` 按单条规则启用与屏蔽。

## 工作原理

![dsh-customs-doc-check 核验流程图](docs/assets/dsh-customs-doc-check-flow-v5-light.svg)

1. 读取目标路径的 JSON 或 YAML 报关单台账，并在纯本地内存中解析记录列表。
2. 将每条记录的中英文表头归一化到 17 个标准字段，同时保留原始行号或记录索引。
3. 依次执行 `rules/customs-doc-check.yaml` 中启用的规则（支持自定义正则 `pattern` 与自定义规则文件），输出每条问题的规则编号、级别（`warn`）、命中记录与法规参考依据。
4. 汇总 `error`、`warn`、`info` 与 `skipped` 计数，以只读 JSON 结果返回给调用方。

## 命令、工具与界面

插件向 DeepSeek Harness 注册 1 个只读工具（`R0` 级别）：

| 工具名 | 权限级别 | 主要作用 |
| --- | --- | --- |
| `customs_doc_check` | `R0`（纯只读） | 读取本地 JSON/YAML 报关单台账并按规则集返回问题明细与汇总计数 |

完整的工具输入参数、17 个标准字段映射表及全部 7 条规则定义请查阅 [docs/configuration.md](docs/configuration.md)。

## 配置

常用配置项均在插件配置文件中声明，关键项概览如下：

| 配置项 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `rulesFile` | `string` | `rules/customs-doc-check.yaml` | 自定义 YAML 规则文件路径 |
| `disabledRules` | `string[]` | `[]` | 需要禁用的规则 ID 列表（如 `["CD-003"]`） |
| `onlyRules` | `string[]` | `[]` | 仅运行指定的规则 ID 列表；非空时优先于 `disabledRules` |
| `skipNotes` | `string` | `""` | 附加在核验摘要中的跳过说明备注 |
| `timeoutMs` | `number` | `120000` | 单次核验超时阈值（毫秒） |

全部配置字段、规则参数（如 `CD-002` 与 `CD-003` 的可调正则 `pattern`）及参考规范出处详见 [docs/configuration.md](docs/configuration.md)。

## 安全边界、权限与已知限制

- **只读与零网络外联**：插件仅读取调用方指定的本地台账文件与规则文件，不修改任何源文件、不发起网络请求、不依赖外部数据库或在线接口。
- **不替代海关归类与正式审单**：`CD-002` 仅核验 10 位数字格式而不判断商品税则归类是否正确；所有内置规则均为辅助核对提示（`warn` / `derived-from-principle`），不能替代报关员专业判断或海关官方审核结论。
- **申报日期留空处理**：依据《中华人民共和国海关进出口货物报关单填制规范》，申报前申报日期免予填报，因此 `CD-006` 不会对空白申报日期报错，仅校验已填写日期的可解析性与非未来性。
- **重量缺失跳过语义**：`CD-005` 仅对同时存在有效毛重与净重的行进行比较；若整份台账均无可比对记录，该规则计入 `skipped`。

## 兼容性

- **DeepSeek Harness**：`>=0.4.0-rc.1 <0.5.0-0`（已适配 `0.4.1-alpha.1` PTC 默认模式）
- **Node.js**：`^24.22.3 || >=26.13.1`（纯 ESM 模块）
- **参考标准**：《中华人民共和国海关进出口货物报关单填制规范》（海关总署公告 2019 年第 18 号）、GB/T 12406—2022《表示货币的代码》、《中华人民共和国海关进出口货物申报管理规定》

## 扩展与进阶

- **自定义规则集**：复制 `rules/customs-doc-check.yaml` 并调整 `CD-002`（商品编号位数/格式）或 `CD-003`（允许币制正则）的 `pattern`，通过 `rulesFile` 指向新文件即可生效。
- **CI 流水线集成**：可在提交前或导出单证后直接调用 `node samples/quickstart/run.mjs --check` 或通过 DSH CLI 批处理脚本接入自动化质检。
- **组合使用**：作为 `dsh-check-pack` 金融与外贸合规领域的成员插件，可与 `dsh-hs-classify`、`dsh-import-customs-check`、`dsh-lc-doc-check` 等插件联动，覆盖从归类到单证一致性的完整核验链路。

## FAQ

**1. 为什么申报日期留空时 `CD-006` 没有触发告警？**  
根据《中华人民共和国海关进出口货物报关单填制规范》，企业申报时申报日期可免予填报，由海关接受申报时生成，因此插件仅在已填写申报日期时校验其格式及是否晚于当前日期。

**2. 毛重和净重字段带有 `KGS` 或 `KG` 单位也能识别吗？**  
可以。`CD-005` 支持解析类似 `12.5KGS` 的带单位字符串并提取数值比对；若某行缺少毛重或净重则会跳过该行。

**3. 能否只检查 HS 编码与币制代码，关闭其他规则？**  
可以。在配置中设置 `onlyRules: ["CD-002", "CD-003"]` 即可仅运行这两条规则。

## 生态与互操作

本插件隶属于 PerryLink DSH 插件家族（`dsh-check-pack` `finance` 领域成员），可与同系列外贸、单证及合规核验插件协同运行。完整的 99 个插件目录与分类索引请参阅 [docs/family.md](docs/family.md)。

## 开发与许可证

### 本地开发与验证

```bash
pnpm install
pnpm run build
pnpm run check
```

其中 `pnpm run check` 会依次执行 `typecheck`、`test`、`check:citations`、`check:readmes`、`verify:self-contained` 与 `check:lockfile`。

### 许可证

本项目基于 [Apache-2.0](LICENSE) 许可证开源。

<!-- automd:footer -->
<!-- /automd:footer -->
