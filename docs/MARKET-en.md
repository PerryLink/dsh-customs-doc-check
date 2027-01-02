# Customs Document Check (`dsh-customs-doc-check`)

An offline, local read-only DeepSeek Harness (DSH) rule-checking plugin for reviewing JSON or YAML customs declaration ledgers before filing. Evaluates 7 configurable rules (`CD-001`–`CD-007`) covering goods names/amounts, 10-digit HS code format, 3-letter uppercase currency codes, duplicate document IDs, gross vs. net weight inversions, future declaration dates, and template placeholders while normalizing Chinese and English headers into 17 canonical fields.

## Best For

- Exporters, importers, and customs brokers running pre-filing consistency checks on declaration ledgers.
- Trade compliance teams automating offline document hygiene checks before submission.
- Pairing with `dsh-hs-classify`, `dsh-lc-doc-check`, and `dsh-origin-rvc-check` across the trade documentation workflow.

## Key Capabilities

- **7 configurable customs rules (`CD-001`–`CD-007`)**: Checks goods name/amount presence, 10-digit HS code format, 3-letter currency codes, unique document IDs, gross ≥ net weight, valid non-future declaration dates, and placeholder tokens.
- **Bilingual header normalization**: Automatically maps Chinese and English column aliases to 17 canonical fields.
- **Unit-aware weights & explicit skips**: Parses strings like `12.5KGS` and explicitly reports `skipped` when comparable rows are absent.
- **Custom YAML overrides**: Scope or extend checks via `rulesFile`, `onlyRules`, and `disabledRules`.

## Quick Try

```bash
dsh plugin --profile <name> add dsh-customs-doc-check
```

After installing, prompt in chat:

> Run this check with the bundled sample and tell me how many issues were found and their severity levels.

## Security Boundaries & Permissions

- **Reads**: User-specified local ledger and rule files only.
- **Writes**: None (`writes: []`); never modifies source files.
- **Network / External**: `network: false`, `external: []`; fully offline with no external APIs or model calls.
- **Review boundary**: `CD-002` checks 10-digit syntax only and does not replace official tariff classification or customs adjudication.
