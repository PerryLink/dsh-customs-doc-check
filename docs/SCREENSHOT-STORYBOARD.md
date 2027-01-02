# `dsh-customs-doc-check` 市场实拍 3 图分镜草案

> 既有实拍资产已保留：`docs/assets/dsh-customs-doc-check-tool-card-2026-12-13.png`、`docs/assets/quickstart.png`、`docs/assets/dsh-customs-doc-check-flow-v5-light.svg`、`docs/social-preview.png`。以下分镜供后续统一补拍 1440×900 实拍图时参考（严禁包含真实企业税号、提单号或客户信息）。

## Shot 1：首跑工具卡片总览（核心场景）

- **画面**：DSH Desktop 对话区展示 `customs_doc_check` 对 `samples/quickstart/input/CD-001-unsafe.json` 的检查结果卡片。
- **重点元素**：`1 issue(s) — error 0, warn 1, info 0`、`skipped: 0`，清晰展示规则号 `CD-001` 与异常字段。

## Shot 2：多规则命中与中英文表头归一化

- **画面**：展示包含 HS 编码、币制、毛重/净重（含 `12.5KGS`）与申报日期的合成台账核对输出。
- **重点元素**：规则编号 `CD-001`–`CD-007`、引用出处及未触发规则的 `skipped` 透明列报。

## Shot 3：规则配置与纯本地只读边界

- **画面**：展示 `rulesFile` / `onlyRules` / `disabledRules` / `timeoutMs` 配置片段与 `R0` 只读、`network: false` 安全边界说明。
