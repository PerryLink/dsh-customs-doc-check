# dsh-customs-doc-check

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![DSH plugin](https://img.shields.io/badge/dsh--plugin-✅-green)](https://github.com/topics/dsh-plugin)

[中文](README.md) | [English](README-en.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-alpha.1 <0.5.0-0` · Node `>=24.9.0 <25` · Complemento local de solo lectura sin conexión
<!-- automd:compat -->

<!-- automd:npm-downloads -->
> Descargas acumuladas en npm: **6,287** (2026-10-07 a 2026-12-21, [API oficial](https://api.npmjs.org/downloads/point/2026-10-07:2026-12-21/dsh-customs-doc-check); conteo bruto de npm incl. CI/espejos/bots)
<!-- /automd:npm-downloads -->

## Descripción general

`dsh-customs-doc-check` es un complemento verificador de reglas local, de solo lectura y sin conexión para DeepSeek Harness (DSH) diseñado para revisar registros de declaraciones aduaneras en JSON o YAML antes de su presentación. Incluye 7 reglas configurables (`CD-001` a `CD-007`) que cubren nombres de mercancía o importes faltantes, formato de código HS de 10 dígitos, códigos de moneda de 3 letras en mayúsculas, ID de documento duplicados, inversiones de peso bruto vs. neto, fechas de declaración futuras y marcadores de plantilla, normalizando encabezados chinos e ingleses a 17 campos canónicos.

![dsh-customs-doc-check tool card screenshot](docs/assets/dsh-customs-doc-check-tool-card-2026-12-13.png)

## Inicio rápido

### 1. Instalar el complemento

```bash
dsh plugin --profile <name> add dsh-customs-doc-check
```

O instálelo directamente desde Git:

```bash
dsh plugin --profile <name> add github:PerryLink/dsh-customs-doc-check
```

### 2. Ejecutar la verificación rápida sin conexión

El repositorio incluye un ejemplo mínimo en `samples/quickstart/input/CD-001-unsafe.json` para reproducir una advertencia `CD-001` sin conexión:

```bash
node samples/quickstart/run.mjs --check
```

Salida esperada: `1 issue(s) — error 0, warn 1, info 0` (`skipped: 0`).

![Quickstart run screenshot](docs/assets/quickstart.png)

### 3. Invocar dentro de una sesión DSH

Pida a DeepSeek Harness que ejecute `customs_doc_check` en su archivo:

```text
Run customs_doc_check on samples/quickstart/input/CD-001-unsafe.json.
```

## Capacidades principales

- **7 reglas configurables de registro aduanero (`CD-001`–`CD-007`)**: Detecta nombres o importes faltantes, códigos HS que no tengan 10 dígitos, códigos de moneda inválidos, ID de documento duplicados, peso bruto inferior al neto, fechas de declaración no válidas o futuras (permitiendo fechas vacías al presentar) y marcadores de posición.
- **Normalización bilingüe de encabezados**: Asigna automáticamente alias comunes en chino e inglés a 17 campos canónicos (consulte [docs/configuration.md](docs/configuration.md)).
- **Análisis de peso con unidades y contabilidad de omitidos**: Analiza cadenas como `12.5KGS`, omite filas sin peso bruto o neto y marca `CD-005` como `skipped` si no hay filas comparables.
- **Anulaciones YAML externas y filtrado de reglas**: Permite anular el archivo mediante `rulesFile` y filtrar mediante `onlyRules` o `disabledRules`.

## Cómo funciona

![dsh-customs-doc-check workflow diagram](docs/assets/dsh-customs-doc-check-flow-v5-light.svg)

1. Carga localmente en memoria el registro aduanero JSON o YAML.
2. Normaliza los encabezados chinos e ingleses en 17 campos canónicos preservando las referencias de fila.
3. Evalúa las reglas habilitadas desde `rules/customs-doc-check.yaml` (o `rulesFile` personalizado), adjuntando ID de regla, severidad `warn`, registros coincidentes y referencias normativas.
4. Devuelve un informe JSON estructurado de solo lectura con los recuentos `error`, `warn`, `info` y `skipped`.

## Comandos, herramientas e interfaz

El complemento registra 1 herramienta de solo lectura (`R0`) en DeepSeek Harness:

| Herramienta | Nivel de permiso | Propósito |
| --- | --- | --- |
| `customs_doc_check` | `R0` (solo lectura) | Lee un registro local JSON/YAML de declaración aduanera y devuelve los hallazgos y recuentos |

Para parámetros completos, los 17 campos canónicos y las 7 reglas, consulte [docs/configuration.md](docs/configuration.md).

## Configuración

Las principales opciones de configuración del complemento se resumen a continuación:

| Opción | Tipo | Predeterminado | Descripción |
| --- | --- | --- | --- |
| `rulesFile` | `string` | `rules/customs-doc-check.yaml` | Ruta a un archivo YAML de reglas personalizado |
| `disabledRules` | `string[]` | `[]` | IDs de reglas a desactivar (ej.: `["CD-003"]`) |
| `onlyRules` | `string[]` | `[]` | Lista permitida de IDs de reglas; prevalece sobre `disabledRules` cuando no está vacía |
| `skipNotes` | `string` | `""` | Nota opcional adjunta al resumen de verificación |
| `timeoutMs` | `number` | `120000` | Umbral de tiempo de espera por ejecución en milisegundos |

Consulte [docs/configuration.md](docs/configuration.md) para los esquemas completos, expresiones regulares ajustables (`pattern` en `CD-002`, `CD-003`) y referencias normativas.

## Límites de seguridad, permisos y limitaciones conocidas

- **Solo lectura y totalmente sin conexión**: Solo lee el registro y archivo de reglas indicados; nunca modifica archivos de origen ni realiza llamadas de red o a API externas.
- **No sustituye la clasificación aduanera oficial**: `CD-002` solo valida sintaxis de 10 dígitos y no verifica la clasificación arancelaria; todas las reglas integradas emiten hallazgos informativos `warn`.
- **Fechas de declaración vacías permitidas**: Según el Anuncio N.º 18 (2019) de la GACC, la fecha de declaración está exenta al enviar, por lo que `CD-006` solo valida fechas informadas.
- **Filas sin peso omitidas**: `CD-005` solo compara filas donde tanto peso bruto como neto están presentes y son analizables.

## Compatibilidad

- **DeepSeek Harness**: `>=0.4.0-alpha.1 <0.5.0-0`
- **Node.js**: `>=24.9.0 <25` (ESM puro)
- **Normas de referencia**: Anuncio N.º 18 (2019) de GACC, GB/T 12406—2022 y disposiciones aduaneras de la RPC

## Extensiones y uso avanzado

- **Conjuntos de reglas personalizados**: Copie `rules/customs-doc-check.yaml`, ajuste `pattern` en `CD-002` o `CD-003` y apunte `rulesFile` al archivo.
- **Integración CI**: Ejecute `node samples/quickstart/run.mjs --check` durante controles previos a la presentación.
- **Composición de paquetes**: Parte del dominio `finance` de `dsh-check-pack`; se combina con `dsh-hs-classify`, `dsh-import-customs-check` y `dsh-lc-doc-check`.

## Preguntas frecuentes

**1. ¿Por qué `CD-006` no advierte cuando la fecha de declaración está vacía?**  
Según las especificaciones de presentación de GACC, la fecha se asigna tras la aceptación aduanera, por lo que `CD-006` solo valida fechas presentes.

**2. ¿`CD-005` admite pesos con unidades como `12.5KGS`?**  
Sí. Los sufijos de unidad como `KGS` se analizan automáticamente antes de comparar peso bruto y neto.

**3. ¿Puedo ejecutar solo las verificaciones de código HS y moneda?**  
Sí. Configure `onlyRules: ["CD-002", "CD-003"]`.

## Ecosistema e interoperabilidad

Este complemento pertenece a la familia de complementos DSH de PerryLink (dominio `finance` de `dsh-check-pack`). Explore el catálogo de 99 complementos en [docs/family.md](docs/family.md).

## Desarrollo y licencia

### Desarrollo local y verificación

```bash
pnpm install
pnpm run build
pnpm run check
```

`pnpm run check` ejecuta `typecheck`, `test`, `check:citations`, `check:readmes`, `verify:self-contained` y `check:lockfile`.

### Licencia

Bajo licencia [Apache-2.0](LICENSE).

<!-- automd:footer -->
