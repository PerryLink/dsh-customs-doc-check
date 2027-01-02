# dsh-customs-doc-check

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (adaptado ao modo padrão PTC `0.4.1-alpha.1`) · Node `^24.22.3 || >=26.13.1` · Plugin local offline somente leitura
<!-- /automd:compat -->

## Visão geral

`dsh-customs-doc-check` é um plugin offline, local e somente leitura do DeepSeek Harness (DSH) para revisar registros de declaração aduaneira em JSON ou YAML antes do envio. Inclui 7 regras configuráveis (`CD-001` a `CD-007`) cobrindo nome de mercadoria ou valor ausente, formato de código HS de 10 dígitos, códigos de moeda de 3 letras maiúsculas, IDs duplicados, inversão entre peso bruto e líquido, datas futuras de declaração e marcadores de modelo, normalizando cabeçalhos em chinês e inglês em 17 campos canônicos.

![Captura do cartão de ferramenta dsh-customs-doc-check](docs/assets/dsh-customs-doc-check-tool-card-2026-12-13.png)

## Início rápido

1. Instale o plugin:

```bash
dsh plugin --profile <name> add dsh-customs-doc-check
```

2. Execute a verificação rápida offline (amostra incluída `samples/quickstart/input/CD-001-unsafe.json`):

```bash
node samples/quickstart/run.mjs --check
```

Saída esperada: `1 issue(s) — error 0, warn 1, info 0` (`skipped: 0`).

![Captura do início rápido](docs/assets/quickstart.png)

3. Invoque em uma sessão do DSH:

```text
Execute customs_doc_check em samples/quickstart/input/CD-001-unsafe.json.
```

## Principais recursos

- **7 regras configuráveis de documentos aduaneiros (`CD-001`–`CD-007`)**: cobre nome/valor obrigatório, código HS de 10 dígitos, código de moeda de 3 letras, unicidade de ID, peso bruto ≥ líquido, data de declaração válida e marcadores de modelo.
- **Normalização bilíngue de cabeçalhos**: mapeia colunas em chinês e inglês para 17 campos padrão ([docs/configuration.md](docs/configuration.md)).
- **Análise de peso com unidades e contagem de omitidos**: interpreta valores como `12.5KGS`, ignora linhas sem peso completo e marca `CD-005` como `skipped` quando não há linhas comparáveis.
- **Regras YAML externas e filtragem**: suporta `rulesFile`, `onlyRules` e `disabledRules`.

## Como funciona

![Diagrama de fluxo dsh-customs-doc-check](docs/assets/dsh-customs-doc-check-flow-v5-light.svg)

Carrega o registro JSON/YAML em memória local, normaliza os cabeçalhos para 17 campos padrão, avalia as regras ativas de `rules/customs-doc-check.yaml` e retorna um relatório JSON somente leitura com contagens de `error`, `warn`, `info` e `skipped`.

## Comandos, ferramentas e interface

| Ferramenta | Nível de permissão | Finalidade |
| --- | --- | --- |
| `customs_doc_check` | `R0` (somente leitura) | Lê um registro aduaneiro local JSON/YAML e retorna achados e contagens |

Veja [docs/configuration.md](docs/configuration.md) para parâmetros completos e mapeamento dos 17 campos.

## Configuração

| Chave | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `rulesFile` | `string` | `rules/customs-doc-check.yaml` | Caminho para arquivo YAML de regras personalizado |
| `disabledRules` | `string[]` | `[]` | Lista de IDs de regras desativadas (ex.: `["CD-003"]`) |
| `onlyRules` | `string[]` | `[]` | Lista permitida de IDs de regras (prevalece sobre `disabledRules`) |
| `skipNotes` | `string` | `""` | Nota opcional anexada ao resumo |
| `timeoutMs` | `number` | `120000` | Limite de tempo por execução em milissegundos |

Mais detalhes e padrões regex em [docs/configuration.md](docs/configuration.md).

## Limites de segurança, permissões e limitações conhecidas

- **Somente leitura e 100% offline**: lê apenas os arquivos locais informados; não modifica arquivos originais nem faz chamadas de rede.
- **Não substitui classificação tarifária oficial**: `CD-002` valida apenas o formato de 10 dígitos; todas as regras emitem avisos orientativos (`warn`).
- **Data de declaração em branco permitida**: conforme a norma aduaneira, a data pode ficar vazia antes do registro; `CD-006` valida apenas datas preenchidas.
- **Linhas sem peso ignoradas**: `CD-005` compara apenas linhas com peso bruto e líquido válidos.

## Compatibilidade

- **DeepSeek Harness**: `>=0.4.0-rc.1 <0.5.0-0` (adaptado ao modo padrão PTC `0.4.1-alpha.1`)
- **Node.js**: `^24.22.3 || >=26.13.1` (ESM puro)
- **Normas de referência**: Anúncio GACC n.º 18 (2019), GB/T 12406—2022

## Extensões e uso avançado

- **Regras personalizadas**: copie `rules/customs-doc-check.yaml`, ajuste `pattern` em `CD-002`/`CD-003` e configure `rulesFile`.
- **Integração CI**: execute `node samples/quickstart/run.mjs --check` em rotinas automatizadas.
- **Composição**: combina com `dsh-hs-classify`, `dsh-import-customs-check` e `dsh-lc-doc-check`.

## FAQ

**1. Por que `CD-006` não alerta quando a data de declaração está vazia?**  
Porque antes do envio à alfândega a data é dispensada; apenas datas preenchidas são verificadas.

**2. Pesos com unidade como `12.5KGS` são reconhecidos?**  
Sim. O sufixo de unidade é interpretado automaticamente para comparação numérica.

**3. Posso verificar apenas código HS e moeda?**  
Sim. Configure `onlyRules: ["CD-002", "CD-003"]`.

## Ecossistema e interoperabilidade

Pertence à família de plugins PerryLink DSH (membro de `dsh-check-pack`). Catálogo completo em [docs/family.md](docs/family.md).

## Desenvolvimento e licença

```bash
pnpm install
pnpm run build
pnpm run check
```

`pnpm run check` executa `typecheck`, `test`, `check:citations`, `check:readmes`, `verify:self-contained` e `check:lockfile`. Licenciado sob [Apache-2.0](LICENSE).

<!-- automd:footer -->
© PerryLink · [Apache-2.0](LICENSE)
<!-- /automd:footer -->
