# dsh-customs-doc-check

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0`（已適配 `0.4.1-alpha.1` PTC 預設模式） · Node `^24.22.3 || >=26.13.1` · 純離線本地唯讀外掛
<!-- /automd:compat -->

## 簡介

`dsh-customs-doc-check` 是一款面向進出口企業與報關單證覆核場景的 DeepSeek Harness（DSH）純離線規則核驗外掛，用於檢查 JSON 或 YAML 格式報關單台帳的欄位完整性與內部一致性。外掛內建 7 條可配置規則（`CD-001` 至 `CD-007`），涵蓋商品名稱/金額缺失、10 位商品編號（HS 編碼）格式、3 位大寫幣制代碼、單證編號重複、毛重/淨重倒掛、未來申報日期及範本佔位符殘留等問題，並自動將中英文常見欄名歸一化至 17 個標準欄位。

![dsh-customs-doc-check 工具卡片截圖](docs/assets/dsh-customs-doc-check-tool-card-2026-12-13.png)

## 快速上手

1. 安裝外掛：

```bash
dsh plugin --profile <name> add dsh-customs-doc-check
```

2. 執行離線快速驗證（隨包範例 `samples/quickstart/input/CD-001-unsafe.json`）：

```bash
node samples/quickstart/run.mjs --check
```

預期輸出摘要：`1 issue(s) — error 0, warn 1, info 0`（`skipped: 0`）。

![快速上手執行截圖](docs/assets/quickstart.png)

3. 在 DSH 對話中呼叫：

```text
請用 customs_doc_check 核查 samples/quickstart/input/CD-001-unsafe.json 這份報關單台帳。
```

## 核心能力

- **7 條可配置報關單證規則（`CD-001`–`CD-007`）**：覆蓋品名/金額必填、10 位 HS 編碼格式、3 位大寫幣制代碼、單證編號唯一性、毛重不小於淨重、申報日期合法性與品名佔位符殘留。
- **中英文表頭自動歸一化**：相容中英文及常見縮寫欄名，統一對應至 17 個規範欄位（詳見 [docs/configuration.md](docs/configuration.md)）。
- **帶單位重量解析與跳過統計**：支援解析如 `12.5KGS` 的帶單位重量；缺少毛重或淨重的記錄自動跳過，無可比對記錄時標記為 `skipped`。
- **外部 YAML 規則覆蓋與精細過濾**：支援透過 `rulesFile`、`onlyRules`、`disabledRules` 按需啟用或屏蔽規則。

## 工作原理

![dsh-customs-doc-check 核驗流程圖](docs/assets/dsh-customs-doc-check-flow-v5-light.svg)

外掛讀取本地 JSON/YAML 報關單台帳，將表頭歸一化到 17 個標準欄位，依序執行 `rules/customs-doc-check.yaml` 中啟用的規則，並以唯讀 JSON 彙總 `error`、`warn`、`info` 與 `skipped` 計數。

## 命令、工具與介面

| 工具名 | 權限級別 | 主要作用 |
| --- | --- | --- |
| `customs_doc_check` | `R0`（純唯讀） | 讀取本地 JSON/YAML 報關單台帳並依規則集返回問題明細與彙總計數 |

完整工具輸入參數與 17 個標準欄位對照請查閱 [docs/configuration.md](docs/configuration.md)。

## 配置

| 配置項 | 類型 | 預設值 | 說明 |
| --- | --- | --- | --- |
| `rulesFile` | `string` | `rules/customs-doc-check.yaml` | 自訂 YAML 規則檔案路徑 |
| `disabledRules` | `string[]` | `[]` | 需要停用的規則 ID 列表（如 `["CD-003"]`） |
| `onlyRules` | `string[]` | `[]` | 僅執行的規則 ID 列表；非空時優先於 `disabledRules` |
| `skipNotes` | `string` | `""` | 附加在核驗摘要中的跳過說明備註 |
| `timeoutMs` | `number` | `120000` | 單次核驗逾時閾值（毫秒） |

全部配置欄位與可調正則 `pattern` 詳見 [docs/configuration.md](docs/configuration.md)。

## 安全邊界、權限與已知限制

- **唯讀與零網路外連**：僅讀取呼叫方指定的本地台帳與規則檔案，不修改原始檔、不發起網路請求。
- **不替代海關歸類與正式審單**：`CD-002` 僅核驗 10 位數字格式，所有內建規則均為輔助提示，不替代報關員專業判斷或海關官方審核結論。
- **申報日期留空處理**：申報前免予填報申報日期，因此 `CD-006` 不對空白日期報錯，僅校驗已填寫日期。
- **重量缺失跳過語義**：`CD-005` 僅比較同時具毛重與淨重的行；整份台帳無可比對記錄時記入 `skipped`。

## 相容性

- **DeepSeek Harness**：`>=0.4.0-rc.1 <0.5.0-0`（已適配 `0.4.1-alpha.1` PTC 預設模式）
- **Node.js**：`^24.22.3 || >=26.13.1`（純 ESM 模組）
- **參考標準**：《中華人民共和國海關進出口貨物報關單填製規範》（海關總署公告 2019 年第 18 號）、GB/T 12406—2022

## 擴充與進階

- **自訂規則集**：複製 `rules/customs-doc-check.yaml` 調整 `CD-002` 或 `CD-003` 的 `pattern`，透過 `rulesFile` 載入。
- **CI 流水線整合**：可直接執行 `node samples/quickstart/run.mjs --check` 接入自動化質檢。
- **組合使用**：可與 `dsh-hs-classify`、`dsh-import-customs-check`、`dsh-lc-doc-check` 等外掛協同。

## FAQ

**1. 為什麼申報日期留空時 `CD-006` 沒有觸發告警？**  
依海關填製規範，申報前可免填申報日期，外掛僅校驗已填寫日期的格式與是否晚於當日。

**2. 毛重和淨重帶有 `KGS` 單位也能識別嗎？**  
可以。`CD-005` 會自動解析如 `12.5KGS` 的帶單位數值並比對。

**3. 能否只檢查 HS 編碼與幣制代碼？**  
可以。在配置中設定 `onlyRules: ["CD-002", "CD-003"]` 即可。

## 生態與互操作

本外掛隸屬於 PerryLink DSH 外掛家族（`dsh-check-pack` 成員），完整目錄參閱 [docs/family.md](docs/family.md)。

## 開發與授權條款

```bash
pnpm install
pnpm run build
pnpm run check
```

`pnpm run check` 依序執行 `typecheck`、`test`、`check:citations`、`check:readmes`、`verify:self-contained` 與 `check:lockfile`。本專案基於 [Apache-2.0](LICENSE) 授權條款開源。

<!-- automd:footer -->
© PerryLink · [Apache-2.0](LICENSE)
<!-- /automd:footer -->
