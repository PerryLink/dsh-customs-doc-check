# dsh-customs-doc-check

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (angepasst an `0.4.1-alpha.1` PTC-Standardmodus) · Node `^24.22.3 || >=26.13.1` · Lokales Offline-Plugin (nur lesend)
<!-- /automd:compat -->

## Überblick

`dsh-customs-doc-check` ist ein lokales, offline arbeitendes Nur-Lese-Plugin für DeepSeek Harness (DSH) zur Prüfung von Zollanmeldungs-Registern im JSON- oder YAML-Format vor der Einreichung. Es enthält 7 konfigurierbare Regeln (`CD-001`–`CD-007`) für fehlende Warenbezeichnungen/Beträge, 10-stellige HS-Codes, 3-stellige Währungscodes in Großbuchstaben, doppelte Dokument-IDs, Brutto-/Nettogewicht-Umkehrungen, zukünftige Anmeldedaten und Vorlagen-Platzhalter und normalisiert chinesische sowie englische Spaltennamen auf 17 kanonische Felder.

![dsh-customs-doc-check Tool-Card-Screenshot](docs/assets/dsh-customs-doc-check-tool-card-2026-12-13.png)

## Schnellstart

1. Plugin installieren:

```bash
dsh plugin --profile <name> add dsh-customs-doc-check
```

2. Offline-Schnellprüfung ausführen (mitgeliefertes Beispiel `samples/quickstart/input/CD-001-unsafe.json`):

```bash
node samples/quickstart/run.mjs --check
```

Erwartete Ausgabe: `1 issue(s) — error 0, warn 1, info 0` (`skipped: 0`).

![Quickstart-Screenshot](docs/assets/quickstart.png)

3. In einer DSH-Sitzung aufrufen:

```text
Führe customs_doc_check auf samples/quickstart/input/CD-001-unsafe.json aus.
```

## Kernfunktionen

- **7 konfigurierbare Zolldokument-Regeln (`CD-001`–`CD-007`)**: prüft Pflichtangaben, 10-stellige HS-Codes, 3-stellige Währungscodes, eindeutige Dokument-IDs, Brutto ≥ Nettogewicht, gültige Anmeldedaten und Platzhalter.
- **Zweisprachige Spaltennormalisierung**: ordnet chinesische und englische Spaltennamen 17 Standardfeldern zu ([docs/configuration.md](docs/configuration.md)).
- **Gewichtserkennung mit Einheiten & Skip-Zählung**: parst Werte wie `12.5KGS`, überspringt unvollständige Zeilen und markiert `CD-005` als `skipped`, wenn keine vergleichbaren Zeilen vorliegen.
- **Externe YAML-Regeln & Filter**: unterstützt `rulesFile`, `onlyRules` und `disabledRules`.

## Funktionsweise

![dsh-customs-doc-check Ablaufdiagramm](docs/assets/dsh-customs-doc-check-flow-v5-light.svg)

Lädt das lokale JSON-/YAML-Register in den Arbeitsspeicher, normalisiert die Spalten auf 17 Felder, wertet aktive Regeln aus `rules/customs-doc-check.yaml` aus und liefert einen schreibgeschützten JSON-Bericht mit `error`, `warn`, `info` und `skipped`.

## Befehle, Tools & UI

| Tool | Berechtigung | Zweck |
| --- | --- | --- |
| `customs_doc_check` | `R0` (nur lesend) | Liest ein lokales JSON-/YAML-Zollregister und liefert Regelbefunde samt Zusammenfassung |

Alle Parameter und die 17-Felder-Zuordnung finden sich in [docs/configuration.md](docs/configuration.md).

## Konfiguration

| Schlüssel | Typ | Standard | Beschreibung |
| --- | --- | --- | --- |
| `rulesFile` | `string` | `rules/customs-doc-check.yaml` | Pfad zu einer benutzerdefinierten YAML-Regeldatei |
| `disabledRules` | `string[]` | `[]` | Zu deaktivierende Regel-IDs (z. B. `["CD-003"]`) |
| `onlyRules` | `string[]` | `[]` | Positivliste auszuführender Regel-IDs (hat Vorrang vor `disabledRules`) |
| `skipNotes` | `string` | `""` | Optionale Notiz im Prüfbericht |
| `timeoutMs` | `number` | `120000` | Zeitlimit pro Prüflauf in Millisekunden |

Details und konfigurierbare Regex-Muster stehen in [docs/configuration.md](docs/configuration.md).

## Sicherheitsgrenzen, Berechtigungen & bekannte Einschränkungen

- **Nur lesend & vollständig offline**: liest ausschließlich angegebene lokale Dateien; keine Dateimodifikationen, keine Netzwerkaufrufe.
- **Kein Ersatz für offizielle Zolltarifierung**: `CD-002` prüft nur das 10-stellige Format; alle Regeln geben unverbindliche `warn`-Hinweise.
- **Leeres Anmeldedatum zulässig**: vor Einreichung darf das Datum leer bleiben; `CD-006` prüft nur ausgefüllte Daten.
- **Fehlende Gewichtszeilen übersprungen**: `CD-005` vergleicht nur Zeilen mit gültigem Brutto- und Nettogewicht.

## Kompatibilität

- **DeepSeek Harness**: `>=0.4.0-rc.1 <0.5.0-0` (angepasst an `0.4.1-alpha.1` PTC-Standardmodus)
- **Node.js**: `^24.22.3 || >=26.13.1` (reines ESM)
- **Referenzstandards**: GACC-Bekanntmachung Nr. 18 (2019), GB/T 12406—2022

## Erweiterungen & fortgeschrittene Nutzung

- **Eigene Regeln**: `rules/customs-doc-check.yaml` kopieren, `pattern` für `CD-002`/`CD-003` anpassen und per `rulesFile` laden.
- **CI-Integration**: `node samples/quickstart/run.mjs --check` in automatisierte Prüfungen einbinden.
- **Kombination**: ergänzt `dsh-hs-classify`, `dsh-import-customs-check` und `dsh-lc-doc-check`.

## FAQ

**1. Warum warnt `CD-006` bei leerem Anmeldedatum nicht?**  
Weil das Anmeldedatum vor der Einreichung leer bleiben darf; geprüft werden nur ausgefüllte Werte.

**2. Werden Gewichte mit Einheit wie `12.5KGS` erkannt?**  
Ja. Die Einheit wird automatisch geparst, um Brutto- und Nettogewicht numerisch zu vergleichen.

**3. Kann ich nur HS-Code und Währungscode prüfen?**  
Ja. Setzen Sie `onlyRules: ["CD-002", "CD-003"]`.

## Ökosystem & Interoperabilität

Gehört zur PerryLink DSH Plugin-Familie (Mitglied von `dsh-check-pack`). Vollständiger Katalog in [docs/family.md](docs/family.md).

## Entwicklung & Lizenz

```bash
pnpm install
pnpm run build
pnpm run check
```

`pnpm run check` führt `typecheck`, `test`, `check:citations`, `check:readmes`, `verify:self-contained` und `check:lockfile` aus. Lizenziert unter [Apache-2.0](LICENSE).

<!-- automd:footer -->
© PerryLink · [Apache-2.0](LICENSE)
<!-- /automd:footer -->
