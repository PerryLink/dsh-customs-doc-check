# dsh-customs-doc-check

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![DSH plugin](https://img.shields.io/badge/dsh--plugin-✅-green)](https://github.com/topics/dsh-plugin)

[中文](README.md) | [English](README-en.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-alpha.1 <0.5.0-0` · Node `>=24.9.0 <25` · Plugin local offline somente leitura
<!-- automd:compat -->

<!-- automd:npm-downloads -->
> Downloads acumulados no npm: **6,287** (2026-10-07 a 2026-12-21, [API oficial](https://api.npmjs.org/downloads/point/2026-10-07:2026-12-21/dsh-customs-doc-check); contagem bruta do npm incl. CI/espelhos/bots)
<!-- /automd:npm-downloads -->

## Visão geral

`dsh-customs-doc-check` é um plugin verificador de regras offline e somente leitura para o DeepSeek Harness (DSH) voltado à revisão de registros de declaração aduaneira em JSON ou YAML antes do envio. Inclui 7 regras configuráveis (`CD-001` a `CD-007`) cobrindo nomes de mercadorias ou valores ausentes, formato de código HS de 10 dígitos, códigos de moeda de 3 letras maiúsculas, IDs duplicados, inversão entre peso bruto e líquido, datas futuras e marcadores de modelo, normalizando cabeçalhos em chinês e inglês para 17 campos canônicos.

![dsh-customs-doc-check tool card screenshot](docs/assets/dsh-customs-doc-check-tool-card-2026-12-13.png)

## Início rápido

### 1. Instalar o plugin

```bash
dsh plugin --profile <name> add dsh-customs-doc-check
```

Ou instale diretamente pelo canal Git:

```bash
dsh plugin --profile <name> add github:PerryLink/dsh-customs-doc-check
```

### 2. Executar a verificação rápida offline

O repositório inclui um exemplo mínimo em `samples/quickstart/input/CD-001-unsafe.json` para reproduzir um aviso `CD-001` offline:

```bash
node samples/quickstart/run.mjs --check
```

Saída esperada: `1 issue(s) — error 0, warn 1, info 0` (`skipped: 0`).

![Quickstart run screenshot](docs/assets/quickstart.png)

### 3. Invocar dentro de uma sessão DSH

Peça ao DeepSeek Harness para executar `customs_doc_check` no seu arquivo:

```text
Run customs_doc_check on samples/quickstart/input/CD-001-unsafe.json.
```

## Principais recursos

- **7 regras configuráveis de registro aduaneiro (`CD-001`–`CD-007`)**: Sinaliza nomes ou valores ausentes, códigos HS sem 10 dígitos, códigos de moeda inválidos, IDs duplicados, peso bruto abaixo do líquido, datas inválidas ou futuras (permitindo datas vazias no envio) e marcadores de posição.
- **Normalização bilíngue de cabeçalhos**: Mapeia automaticamente aliases comuns em chinês e inglês para 17 campos canônicos (veja [docs/configuration.md](docs/configuration.md)).
- **Análise de peso com unidades e registro de ignorados**: Analisa strings como `12.5KGS`, ignora linhas sem peso bruto ou líquido e marca `CD-005` como `skipped` quando não há linhas comparáveis.
- **Substituições YAML externas e filtragem de regras**: Permite substituir o arquivo via `rulesFile` e filtrar com `onlyRules` ou `disabledRules`.

## Como funciona

![dsh-customs-doc-check workflow diagram](docs/assets/dsh-customs-doc-check-flow-v5-light.svg)

1. Carrega localmente em memória o registro aduaneiro JSON ou YAML.
2. Normaliza cabeçalhos chineses e ingleses em 17 campos canônicos preservando referências de linha.
3. Avalia as regras habilitadas de `rules/customs-doc-check.yaml` (ou `rulesFile` personalizado), anexando ID da regra, severidade `warn`, registros correspondentes e referências normativas.
4. Retorna um relatório JSON estruturado somente leitura com contagens `error`, `warn`, `info` e `skipped`.

## Comandos, ferramentas e interface

O plugin registra 1 ferramenta somente leitura (`R0`) no DeepSeek Harness:

| Ferramenta | Nível de permissão | Finalidade |
| --- | --- | --- |
| `customs_doc_check` | `R0` (somente leitura) | Lê um registro local JSON/YAML de declaração aduaneira e retorna achados e contagens |

Para parâmetros completos, os 17 campos canônicos e todas as 7 regras, consulte [docs/configuration.md](docs/configuration.md).

## Configuração

As principais opções de configuração do plugin estão resumidas abaixo:

| Opção | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `rulesFile` | `string` | `rules/customs-doc-check.yaml` | Caminho para um arquivo YAML de regras personalizado |
| `disabledRules` | `string[]` | `[]` | IDs de regras a desativar (ex.: `["CD-003"]`) |
| `onlyRules` | `string[]` | `[]` | Lista permitida de IDs de regras; tem precedência sobre `disabledRules` quando não vazia |
| `skipNotes` | `string` | `""` | Nota opcional anexada ao resumo da verificação |
| `timeoutMs` | `number` | `120000` | Limite de tempo por execução em milissegundos |

Consulte [docs/configuration.md](docs/configuration.md) para esquemas completos, expressões regulares ajustáveis (`pattern` em `CD-002`, `CD-003`) e referências normativas.

## Limites de segurança, permissões e limitações conhecidas

- **Somente leitura e totalmente offline**: Lê apenas o registro e o arquivo de regras informados; nunca modifica arquivos de origem nem faz chamadas de rede ou a APIs externas.
- **Não substitui classificação aduaneira oficial**: `CD-002` verifica apenas sintaxe de 10 dígitos e não valida a classificação tarifária; todas as regras embutidas emitem achados consultivos `warn`.
- **Datas de declaração vazias permitidas**: Conforme o Anúncio nº 18 (2019) da GACC, a data de declaração é dispensada no envio, portanto `CD-006` valida apenas datas preenchidas.
- **Linhas sem peso ignoradas**: `CD-005` compara apenas linhas com peso bruto e líquido presentes e analisáveis.

## Compatibilidade

- **DeepSeek Harness**: `>=0.4.0-alpha.1 <0.5.0-0`
- **Node.js**: `>=24.9.0 <25` (ESM puro)
- **Normas de referência**: Anúncio nº 18 (2019) da GACC, GB/T 12406—2022 e disposições aduaneiras da RPC

## Extensões e uso avançado

- **Conjuntos de regras personalizados**: Copie `rules/customs-doc-check.yaml`, ajuste `pattern` em `CD-002` ou `CD-003` e aponte `rulesFile` para o arquivo.
- **Integração CI**: Execute `node samples/quickstart/run.mjs --check` em verificações prévias ao envio.
- **Composição de pacotes**: Parte do domínio `finance` do `dsh-check-pack`; combina com `dsh-hs-classify`, `dsh-import-customs-check` e `dsh-lc-doc-check`.

## Perguntas frequentes

**1. Por que `CD-006` não avisa quando a data de declaração está vazia?**  
Conforme as especificações da GACC, a data é atribuída na aceitação aduaneira, então `CD-006` valida apenas datas informadas.

**2. O `CD-005` trata pesos com unidades como `12.5KGS`?**  
Sim. Sufixos de unidade como `KGS` são analisados automaticamente antes da comparação entre peso bruto e líquido.

**3. Posso executar apenas verificações de código HS e moeda?**  
Sim. Defina `onlyRules: ["CD-002", "CD-003"]`.

## Ecossistema e interoperabilidade

Este plugin pertence à família de plugins DSH da PerryLink (domínio `finance` do `dsh-check-pack`). Navegue pelo catálogo de 99 plugins em [docs/family.md](docs/family.md).

## Desenvolvimento e licença

### Desenvolvimento local e verificação

```bash
pnpm install
pnpm run build
pnpm run check
```

`pnpm run check` executa `typecheck`, `test`, `check:citations`, `check:readmes`, `verify:self-contained` e `check:lockfile`.

### Licença

Licenciado sob [Apache-2.0](LICENSE).

<!-- automd:footer -->
