# dsh-customs-doc-check

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (adaptado al modo predeterminado PTC `0.4.1-alpha.1`) · Node `^24.22.3 || >=26.13.1` · Plugin local de solo lectura sin conexión
<!-- /automd:compat -->

## Descripción general

`dsh-customs-doc-check` es un plugin local de solo lectura y sin conexión para DeepSeek Harness (DSH) diseñado para revisar registros de declaraciones aduaneras en JSON o YAML antes de su presentación. Incluye 7 reglas configurables (`CD-001` a `CD-007`) que cubren nombres de mercancía o importes faltantes, formato de código HS de 10 dígitos, códigos de divisa de 3 letras en mayúsculas, IDs de documento duplicados, inversión de peso bruto/neto, fechas de declaración futuras y marcadores de plantilla, normalizando encabezados en chino e inglés en 17 campos canónicos.

![Captura de la tarjeta de herramienta dsh-customs-doc-check](docs/assets/dsh-customs-doc-check-tool-card-2026-12-13.png)

## Inicio rápido

1. Instala el plugin:

```bash
dsh plugin --profile <name> add dsh-customs-doc-check
```

2. Ejecuta la verificación rápida sin conexión (muestra incluida `samples/quickstart/input/CD-001-unsafe.json`):

```bash
node samples/quickstart/run.mjs --check
```

Salida esperada: `1 issue(s) — error 0, warn 1, info 0` (`skipped: 0`).

![Captura de inicio rápido](docs/assets/quickstart.png)

3. Invócalo en una sesión de DSH:

```text
Ejecuta customs_doc_check sobre samples/quickstart/input/CD-001-unsafe.json.
```

## Capacidades principales

- **7 reglas configurables de documentos aduaneros (`CD-001`–`CD-007`)**: cubre nombre/importe obligatorio, código HS de 10 dígitos, divisa de 3 letras, unicidad de ID, peso bruto ≥ neto, fecha de declaración válida y marcadores de plantilla.
- **Normalización bilingüe de encabezados**: asigna alias comunes en chino e inglés a 17 campos estándar ([docs/configuration.md](docs/configuration.md)).
- **Análisis de peso con unidades y conteo de omitidos**: analiza valores como `12.5KGS`, omite filas incompletas y marca `CD-005` como `skipped` si no hay filas comparables.
- **Reglas YAML externas y filtrado**: admite `rulesFile`, `onlyRules` y `disabledRules`.

## Cómo funciona

![Diagrama de flujo dsh-customs-doc-check](docs/assets/dsh-customs-doc-check-flow-v5-light.svg)

Carga el registro JSON/YAML en memoria local, normaliza los encabezados a 17 campos estándar, evalúa las reglas activas de `rules/customs-doc-check.yaml` y devuelve un informe JSON de solo lectura con totales de `error`, `warn`, `info` y `skipped`.

## Comandos, herramientas e interfaz

| Herramienta | Nivel de permiso | Propósito |
| --- | --- | --- |
| `customs_doc_check` | `R0` (solo lectura) | Lee un registro aduanero local JSON/YAML y devuelve hallazgos y conteos |

Consulta [docs/configuration.md](docs/configuration.md) para los parámetros completos y el mapeo de los 17 campos.

## Configuración

| Clave | Tipo | Predeterminado | Descripción |
| --- | --- | --- | --- |
| `rulesFile` | `string` | `rules/customs-doc-check.yaml` | Ruta a un archivo YAML de reglas personalizado |
| `disabledRules` | `string[]` | `[]` | Lista de IDs de reglas desactivadas (p. ej. `["CD-003"]`) |
| `onlyRules` | `string[]` | `[]` | Lista permitida de IDs de reglas (prioritaria sobre `disabledRules`) |
| `skipNotes` | `string` | `""` | Nota opcional adjunta al resumen |
| `timeoutMs` | `number` | `120000` | Tiempo límite por ejecución en milisegundos |

Más detalles y patrones regex configurables en [docs/configuration.md](docs/configuration.md).

## Límites de seguridad, permisos y limitaciones conocidas

- **Solo lectura y sin conexión**: lee únicamente los archivos locales indicados; nunca modifica archivos fuente ni realiza llamadas de red.
- **No sustituye la clasificación arancelaria oficial**: `CD-002` solo valida el formato de 10 dígitos; todas las reglas emiten avisos orientativos (`warn`).
- **Fecha de declaración en blanco permitida**: conforme a la normativa aduanera, la fecha puede quedar vacía antes de presentar; `CD-006` solo valida fechas informadas.
- **Omisión de filas sin peso**: `CD-005` solo compara filas con peso bruto y neto válidos.

## Compatibilidad

- **DeepSeek Harness**: `>=0.4.0-rc.1 <0.5.0-0` (adaptado al modo predeterminado PTC `0.4.1-alpha.1`)
- **Node.js**: `^24.22.3 || >=26.13.1` (ESM puro)
- **Normas de referencia**: Anuncio GACC n.º 18 (2019), GB/T 12406—2022

## Extensiones y uso avanzado

- **Reglas personalizadas**: copia `rules/customs-doc-check.yaml`, ajusta `pattern` en `CD-002`/`CD-003` y apúntalo con `rulesFile`.
- **Integración CI**: ejecuta `node samples/quickstart/run.mjs --check` en tus validaciones previas.
- **Combinación**: complementa `dsh-hs-classify`, `dsh-import-customs-check` y `dsh-lc-doc-check`.

## FAQ

**1. ¿Por qué `CD-006` no avisa cuando la fecha de declaración está vacía?**  
Porque antes de la presentación ante aduanas puede omitirse; solo se validan fechas ya informadas.

**2. ¿Reconoce pesos con unidad como `12.5KGS`?**  
Sí. Extrae automáticamente el valor numérico para comparar peso bruto y neto.

**3. ¿Puedo comprobar solo el código HS y la divisa?**  
Sí. Configura `onlyRules: ["CD-002", "CD-003"]`.

## Ecosistema e interoperabilidad

Pertenece a la familia de plugins PerryLink DSH (miembro de `dsh-check-pack`). Catálogo completo en [docs/family.md](docs/family.md).

## Desarrollo y licencia

```bash
pnpm install
pnpm run build
pnpm run check
```

`pnpm run check` ejecuta `typecheck`, `test`, `check:citations`, `check:readmes`, `verify:self-contained` y `check:lockfile`. Licencia [Apache-2.0](LICENSE).

<!-- automd:footer -->
© PerryLink · [Apache-2.0](LICENSE)
<!-- /automd:footer -->
