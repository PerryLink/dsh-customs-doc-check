# dsh-customs-doc-check

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0`（`0.4.1-alpha.1` PTC デフォルトモード対応） · Node `^24.22.3 || >=26.13.1` · オフライン読み取り専用プラグイン
<!-- /automd:compat -->

## 概要

`dsh-customs-doc-check` は、貿易企業および通関書類審査向けの DeepSeek Harness（DSH）オフライン読み取り専用ルール検証プラグインです。JSON または YAML 形式の通関申告台帳を読み込み、7 つの設定可能ルール（`CD-001`–`CD-007`）で品名・金額欠落、10 桁 HS コード形式、3 文字大文字通貨コード、書類番号重複、総重量・純重量の逆転、未来の申告日、テンプレート仮文言残存を検出し、日中英の一般的な列名を 17 の標準フィールドへ自動正規化します。

![dsh-customs-doc-check ツールカード画面](docs/assets/dsh-customs-doc-check-tool-card-2026-12-13.png)

## クイックスタート

1. プラグインをインストールします：

```bash
dsh plugin --profile <name> add dsh-customs-doc-check
```

2. オフラインのクイック検証を実行します（同梱サンプル `samples/quickstart/input/CD-001-unsafe.json`）：

```bash
node samples/quickstart/run.mjs --check
```

期待される出力：`1 issue(s) — error 0, warn 1, info 0`（`skipped: 0`）。

![クイックスタート実行画面](docs/assets/quickstart.png)

3. DSH セッションから呼び出します：

```text
samples/quickstart/input/CD-001-unsafe.json を customs_doc_check で検証してください。
```

## 主な機能

- **7 つの通関書類ルール（`CD-001`–`CD-007`）**：品名・金額必須、10 桁 HS コード形式、3 文字通貨コード、書類番号一意性、総重量 ≥ 純重量、申告日妥当性、仮文言検出を網羅。
- **中英ヘッダ自動正規化**：中英の別名列を 17 標準フィールドにマッピング（[docs/configuration.md](docs/configuration.md)）。
- **単位付き重量解析とスキップ計上**：`12.5KGS` などの単位文字列を解析し、欠損行は安全にスキップして `skipped` に計上します。
- **外部 YAML 上書きとフィルタ**：`rulesFile`、`onlyRules`、`disabledRules` で柔軟に調整可能です。

## 動作の仕組み

![dsh-customs-doc-check ワークフロー図](docs/assets/dsh-customs-doc-check-flow-v5-light.svg)

ローカルの JSON/YAML 台帳をメモリ内で読み込み、17 標準フィールドへ正規化した後、`rules/customs-doc-check.yaml` の有効ルールを実行し、`error`、`warn`、`info`、`skipped` の集計付き JSON を返します。

## コマンド・ツール・UI

| ツール名 | 権限レベル | 主な用途 |
| --- | --- | --- |
| `customs_doc_check` | `R0`（読み取り専用） | ローカル JSON/YAML 通関台帳を読み込みルール違反と集計を返却 |

パラメータと 17 フィールド定義の詳細は [docs/configuration.md](docs/configuration.md) を参照してください。

## 設定

| 設定キー | 型 | デフォルト | 説明 |
| --- | --- | --- | --- |
| `rulesFile` | `string` | `rules/customs-doc-check.yaml` | カスタム YAML ルールファイルのパス |
| `disabledRules` | `string[]` | `[]` | 無効化するルール ID の一覧（例：`["CD-003"]`） |
| `onlyRules` | `string[]` | `[]` | 実行対象を限定するルール ID 一覧（空でなければ `disabledRules` より優先） |
| `skipNotes` | `string` | `""` | 検証サマリーに付与するスキップ注記 |
| `timeoutMs` | `number` | `120000` | 1 回あたりのタイムアウト（ミリ秒） |

詳細は [docs/configuration.md](docs/configuration.md) を参照してください。

## セキュリティ境界・権限・既知の制限

- **読み取り専用・完全オフライン**：指定されたローカル台帳とルールファイルのみを読み取り、ファイル改変やネットワーク通信を行いません。
- **税関分類や公式審査の代替ではない**：`CD-002` は 10 桁形式のみを確認し、税番分類の妥当性や公式審査結論は代替しません。
- **申告日空欄の扱い**：申告前は空欄が許容されるため、`CD-006` は記入済み日付のみを検証します。
- **重量欠損行のスキップ**：`CD-005` は総重量・純重量の双方が有効な行のみ比較し、比較対象が無い場合は `skipped` とします。

## 互換性

- **DeepSeek Harness**：`>=0.4.0-rc.1 <0.5.0-0`（`0.4.1-alpha.1` PTC デフォルトモード対応）
- **Node.js**：`^24.22.3 || >=26.13.1`（純粋 ESM）
- **参照基準**：中国税関総署公告 2019 年第 18 号、GB/T 12406—2022

## 拡張と応用

- **カスタムルール**：`rules/customs-doc-check.yaml` を複製して `CD-002` / `CD-003` の `pattern` を調整し、`rulesFile` で指定します。
- **CI 連携**：`node samples/quickstart/run.mjs --check` を自動チェックに組み込めます。
- **他プラグイン連携**：`dsh-hs-classify`、`dsh-import-customs-check`、`dsh-lc-doc-check` と併用できます。

## FAQ

**1. 申告日が空欄でも `CD-006` が警告を出さないのはなぜですか？**  
申告書作成時点では空欄が許容されるため、記入済み日付の形式と未来日のみを検査します。

**2. `12.5KGS` のように単位付きの重量も認識されますか？**  
はい。単位を自動解析して数値を比較します。

**3. HS コードと通貨コードだけをチェックできますか？**  
はい。`onlyRules: ["CD-002", "CD-003"]` を設定してください。

## エコシステムと相互運用

PerryLink DSH プラグインファミリー（`dsh-check-pack` メンバー）に属します。全体一覧は [docs/family.md](docs/family.md) を参照してください。

## 開発とライセンス

```bash
pnpm install
pnpm run build
pnpm run check
```

`pnpm run check` は `typecheck`、`test`、`check:citations`、`check:readmes`、`verify:self-contained`、`check:lockfile` を実行します。[Apache-2.0](LICENSE) ライセンスで提供されます。

<!-- automd:footer -->
© PerryLink · [Apache-2.0](LICENSE)
<!-- /automd:footer -->
