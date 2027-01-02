# dsh-customs-doc-check

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![DSH plugin](https://img.shields.io/badge/dsh--plugin-✅-green)](https://github.com/topics/dsh-plugin)

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (adapted for `0.4.1-alpha.1` PTC default mode) · Node `^24.22.3 || >=26.13.1` · Offline local read-only plugin
<!-- /automd:compat -->

<!-- automd:npm-downloads -->
> npm total downloads: **6,287** (2026-10-07 to 2026-12-21, [official API](https://api.npmjs.org/downloads/point/2026-10-07:2026-12-21/dsh-customs-doc-check); raw npm count incl. CI/mirrors/bots)
<!-- /automd:npm-downloads -->

## Overview

`dsh-customs-doc-check` is an offline, read-only DeepSeek Harness (DSH) rule-checking plugin for reviewing JSON or YAML customs declaration ledgers before filing. It ships with 7 configurable rules (`CD-001` through `CD-007`) covering missing goods names or amounts, 10-digit HS code formatting, 3-letter uppercase currency codes, duplicate document IDs, gross-versus-net weight inversions, future declaration dates, and leftover template placeholders, while normalizing common Chinese and English column headers into 17 canonical fields.

![dsh-customs-doc-check tool card screenshot](docs/assets/dsh-customs-doc-check-tool-card-2026-12-13.png)

## Quick Start

### 1. Install the Plugin

```bash
dsh plugin --profile <name> add dsh-customs-doc-check
```

### Try this first after install

> 用自带样例跑一次这项检查，告诉我发现了几条问题、分别是什么级别。

*(Bundled sample: `samples/quickstart/input/CD-001-unsafe.json`)*


Or install directly from the Git channel:

```bash
dsh plugin --profile <name> add github:PerryLink/dsh-customs-doc-check
```

### 2. Run the Offline Quickstart Check

The repository includes a minimal failing fixture at `samples/quickstart/input/CD-001-unsafe.json` to reproduce a `CD-001` warning offline:

```bash
node samples/quickstart/run.mjs --check
```

Expected summary output: `1 issue(s) — error 0, warn 1, info 0` (`skipped: 0`).

**First-run chat prompt:** *"Validate `samples/quickstart/input/CD-001-unsafe.json` with `dsh-customs-doc-check` and list the triggered rule IDs, offending fields, and suggested fixes."*

![Quickstart run screenshot](docs/assets/quickstart.png)

### 3. Invoke Inside a DSH Session

Ask DeepSeek Harness to run `customs_doc_check` on your ledger file:

```text
Run customs_doc_check on samples/quickstart/input/CD-001-unsafe.json.
```

## Core Capabilities

- **7 Configurable Customs Ledger Rules (`CD-001`–`CD-007`)**: Flags missing goods names/amounts, non-10-digit HS codes, invalid 3-letter uppercase currency codes, duplicate document IDs, gross weight below net weight, unparseable or future declaration dates (while allowing blank filing-time dates), and placeholder tokens in goods names.
- **Bilingual Header Normalization**: Automatically maps common Chinese and English column aliases to 17 canonical fields (see [docs/configuration.md](docs/configuration.md)).
- **Unit-Aware Weight Parsing & Skip Accounting**: Parses weight strings with units such as `12.5KGS`, skips rows missing either gross or net weight, and marks `CD-005` as `skipped` when no comparable rows exist.
- **External YAML Overrides & Rule Filtering**: Supports overriding the rule file via `rulesFile` and scoping checks via `onlyRules` or `disabledRules`.

## How It Works

![dsh-customs-doc-check workflow diagram](docs/assets/dsh-customs-doc-check-flow-v5-light.svg)

1. Loads the target JSON or YAML customs document ledger locally in memory.
2. Normalizes Chinese and English column headers across 17 canonical fields while preserving row references.
3. Evaluates enabled rules from `rules/customs-doc-check.yaml` (or a custom `rulesFile`), attaching rule IDs, `warn` severities, matched records, and regulatory references.
4. Returns a structured read-only JSON report summarizing `error`, `warn`, `info`, and `skipped` counts.

## Commands, Tools & UI

The plugin registers 1 read-only (`R0`) tool in DeepSeek Harness:

| Tool Name | Permission Level | Purpose |
| --- | --- | --- |
| `customs_doc_check` | `R0` (read-only) | Reads a local JSON/YAML customs declaration ledger and returns rule findings with summary counts |

For full input parameters, the 17 canonical field mappings, and all 7 rule definitions, see [docs/configuration.md](docs/configuration.md).

## Configuration

Key plugin configuration options are summarized below:

| Option | Type | Default | Description |
| --- | --- | --- | --- |
| `rulesFile` | `string` | `rules/customs-doc-check.yaml` | Path to a custom YAML rules file |
| `disabledRules` | `string[]` | `[]` | Rule IDs to disable (e.g., `["CD-003"]`) |
| `onlyRules` | `string[]` | `[]` | Allowlist of rule IDs to run; takes precedence over `disabledRules` when non-empty |
| `skipNotes` | `string` | `""` | Optional note attached to the check summary |
| `timeoutMs` | `number` | `120000` | Per-run timeout threshold in milliseconds |

See [docs/configuration.md](docs/configuration.md) for full configuration schemas, adjustable regex `pattern` parameters (`CD-002`, `CD-003`), and standard references.

## Security Boundaries, Permissions & Known Limitations

- **Read-Only & Fully Offline**: Reads only the caller-specified ledger and rule files; never modifies source files, makes network calls, or contacts external APIs.
- **Not a Substitute for Official Customs Classification or Review**: `CD-002` checks only 10-digit syntax and does not validate tariff classification accuracy; all built-in rules emit advisory `warn` findings (`derived-from-principle`) rather than binding regulatory determinations.
- **Blank Declaration Dates Allowed**: Under GACC Announcement No. 18 (2019), declaration dates are exempt at submission time, so `CD-006` does not flag empty dates and validates only populated values.
- **Missing Weight Rows Skipped**: `CD-005` compares only rows where both gross and net weights are present and parseable; ledgers with no comparable rows mark the rule as `skipped`.

## Compatibility

- **DeepSeek Harness**: `>=0.4.0-rc.1 <0.5.0-0` (adapted for `0.4.1-alpha.1` PTC default mode)
- **Node.js**: `^24.22.3 || >=26.13.1` (pure ESM)
- **Reference Standards**: GACC Announcement No. 18 (2019) *Customs Import/Export Declaration Form Completion Specification*, GB/T 12406—2022 *Codes for the Representation of Currencies*, and *Provisions of the Customs of the PRC on the Administration of Declaration of Import and Export Goods*

## Extensions & Advanced Usage

- **Custom Rule Sets**: Copy `rules/customs-doc-check.yaml`, customize `pattern` expressions on `CD-002` or `CD-003`, and point `rulesFile` to your custom YAML file.
- **CI Integration**: Run `node samples/quickstart/run.mjs --check` or invoke the tool via DSH CLI scripts during pre-filing ledger checks.
- **Bundle Composition**: Part of the `dsh-check-pack` `finance` domain; pairs naturally with `dsh-hs-classify`, `dsh-import-customs-check`, and `dsh-lc-doc-check` for end-to-end trade document pre-checks.

## FAQ

**1. Why does `CD-006` not warn when the declaration date is empty?**  
Under GACC filing specifications, the declaration date is exempt when preparing a submission and is assigned upon customs acceptance, so `CD-006` only validates populated dates for parseability and non-future values.

**2. Does `CD-005` handle weights with units like `12.5KGS`?**  
Yes. Unit suffixes such as `KGS` are parsed automatically before comparing gross and net weights, and rows missing either field are skipped.

**3. Can I run only HS code and currency checks?**  
Yes. Set `onlyRules: ["CD-002", "CD-003"]` in the plugin configuration.

## Ecosystem & Interoperability

This plugin belongs to the PerryLink DSH plugin family (part of the `dsh-check-pack` `finance` domain) and interoperates cleanly with companion trade and compliance checkers. Browse the full 99-plugin catalog in [docs/family.md](docs/family.md).

## Development & License

### Local Development & Verification

```bash
pnpm install
pnpm run build
pnpm run check
```

`pnpm run check` runs `typecheck`, `test`, `check:citations`, `check:readmes`, `verify:self-contained`, and `check:lockfile`.

### License

Licensed under the [Apache-2.0](LICENSE) License.

<!-- automd:footer -->
