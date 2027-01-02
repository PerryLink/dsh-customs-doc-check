# dsh-customs-doc-check

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (adapté au mode PTC par défaut `0.4.1-alpha.1`) · Node `^24.22.3 || >=26.13.1` · Plugin local hors ligne en lecture seule
<!-- /automd:compat -->

## Présentation

`dsh-customs-doc-check` est un plugin DeepSeek Harness (DSH) local, hors ligne et en lecture seule destiné au contrôle des registres de déclaration douanière au format JSON ou YAML avant dépôt. Il embarque 7 règles configurables (`CD-001` à `CD-007`) couvrant les désignations ou montants manquants, le format du code HS à 10 chiffres, les codes devise en 3 majuscules, les doublons d'identifiant, l'inversion poids brut/net, les dates futures et les marqueurs de modèle, tout en normalisant les en-têtes chinois et anglais vers 17 champs canoniques.

![Capture de la carte d'outil dsh-customs-doc-check](docs/assets/dsh-customs-doc-check-tool-card-2026-12-13.png)

## Démarrage rapide

1. Installez le plugin :

```bash
dsh plugin --profile <name> add dsh-customs-doc-check
```

2. Lancez la vérification rapide hors ligne (exemple fourni `samples/quickstart/input/CD-001-unsafe.json`) :

```bash
node samples/quickstart/run.mjs --check
```

Sortie attendue : `1 issue(s) — error 0, warn 1, info 0` (`skipped: 0`).

![Capture du démarrage rapide](docs/assets/quickstart.png)

3. Invoquez-le dans une session DSH :

```text
Exécute customs_doc_check sur samples/quickstart/input/CD-001-unsafe.json.
```

## Fonctionnalités principales

- **7 règles douanières configurables (`CD-001`–`CD-007`)** : couvre désignation/montant requis, code HS à 10 chiffres, code devise 3 lettres, unicité d'identifiant, poids brut ≥ net, validité de la date de déclaration et marqueurs résiduels.
- **Normalisation bilingue des en-têtes** : associe les colonnes chinoises et anglaises à 17 champs standard ([docs/configuration.md](docs/configuration.md)).
- **Analyse du poids avec unités et suivi des exclusions** : interprète `12.5KGS`, ignore les lignes incomplètes et marque `CD-005` comme `skipped` s'il n'y a aucune ligne comparable.
- **Règles YAML externes et filtrage** : prend en charge `rulesFile`, `onlyRules` et `disabledRules`.

## Fonctionnement

![Diagramme de flux dsh-customs-doc-check](docs/assets/dsh-customs-doc-check-flow-v5-light.svg)

Le plugin charge le registre JSON/YAML en mémoire locale, normalise les colonnes en 17 champs standard, évalue les règles actives de `rules/customs-doc-check.yaml` et retourne un rapport JSON en lecture seule résumant `error`, `warn`, `info` et `skipped`.

## Commandes, outils et interface

| Outil | Niveau de permission | Rôle |
| --- | --- | --- |
| `customs_doc_check` | `R0` (lecture seule) | Lit un registre douanier local JSON/YAML et retourne les écarts et totaux |

Voir [docs/configuration.md](docs/configuration.md) pour tous les paramètres et le mappage des 17 champs.

## Configuration

| Clé | Type | Défaut | Description |
| --- | --- | --- | --- |
| `rulesFile` | `string` | `rules/customs-doc-check.yaml` | Chemin vers un fichier YAML de règles personnalisé |
| `disabledRules` | `string[]` | `[]` | Identifiants de règles à désactiver (ex. `["CD-003"]`) |
| `onlyRules` | `string[]` | `[]` | Liste blanche de règles à exécuter (prioritaire sur `disabledRules`) |
| `skipNotes` | `string` | `""` | Note optionnelle jointe au résumé |
| `timeoutMs` | `number` | `120000` | Délai maximal par exécution en millisecondes |

Détails complets et motifs regex dans [docs/configuration.md](docs/configuration.md).

## Limites de sécurité, permissions et restrictions connues

- **Lecture seule et hors ligne** : lit uniquement les fichiers locaux indiqués ; ne modifie aucun fichier source et n'effectue aucun appel réseau.
- **Ne remplace pas le classement tarifaire officiel** : `CD-002` ne vérifie que le format à 10 chiffres ; toutes les règles émettent des avertissements consultatifs (`warn`).
- **Date de déclaration vide autorisée** : la date peut rester vide avant dépôt ; `CD-006` ne vérifie que les dates renseignées.
- **Lignes sans poids ignorées** : `CD-005` ne compare que les lignes disposant d'un poids brut et net valides.

## Compatibilité

- **DeepSeek Harness** : `>=0.4.0-rc.1 <0.5.0-0` (adapté au mode PTC par défaut `0.4.1-alpha.1`)
- **Node.js** : `^24.22.3 || >=26.13.1` (ESM pur)
- **Normes de référence** : Avis GACC n° 18 (2019), GB/T 12406—2022

## Extensions et usage avancé

- **Règles personnalisées** : copiez `rules/customs-doc-check.yaml`, ajustez `pattern` sur `CD-002`/`CD-003` et indiquez `rulesFile`.
- **Intégration CI** : exécutez `node samples/quickstart/run.mjs --check` dans vos contrôles automatisés.
- **Association** : fonctionne avec `dsh-hs-classify`, `dsh-import-customs-check` et `dsh-lc-doc-check`.

## FAQ

**1. Pourquoi `CD-006` n'alerte-t-il pas lorsque la date de déclaration est vide ?**  
Car la date est facultative avant dépôt en douane ; seules les dates saisies sont vérifiées.

**2. Les poids avec unité comme `12.5KGS` sont-ils reconnus ?**  
Oui. L'unité est analysée automatiquement pour comparer poids brut et net.

**3. Puis-je vérifier uniquement le code HS et la devise ?**  
Oui. Définissez `onlyRules: ["CD-002", "CD-003"]`.

## Écosystème et interopérabilité

Fait partie de la famille de plugins PerryLink DSH (membre de `dsh-check-pack`). Catalogue complet dans [docs/family.md](docs/family.md).

## Développement et licence

```bash
pnpm install
pnpm run build
pnpm run check
```

`pnpm run check` exécute `typecheck`, `test`, `check:citations`, `check:readmes`, `verify:self-contained` et `check:lockfile`. Licence [Apache-2.0](LICENSE).

<!-- automd:footer -->
© PerryLink · [Apache-2.0](LICENSE)
<!-- /automd:footer -->
