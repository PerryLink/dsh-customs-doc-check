# dsh-customs-doc-check 配置与规则参考

## 插件配置项（Schemastery `Config`）

在 `cordis.patch.yml` 或宿主配置中覆盖以下字段（定义于 `src/config.ts`）：

| 键 | 类型 | 默认值 | 说明 |
|---|---|---|---|
| `rulesFile` | `string` | `rules/customs-doc-check.yaml` | 规则库文件路径（相对插件根目录） |
| `disabledRules` | `string[]` | `[]` | 停用的规则 ID 列表；停用项会显式列入 `skipped` |
| `onlyRules` | `string[]` | `[]` | 仅执行指定的规则 ID；留空表示执行全部规则 |
| `skipNotes` | `string` | `""` | 附加到每条 `skipped` 说明后的备注文本 |
| `timeoutMs` | `number` | `120000` | 工具协作式超时预算（毫秒） |

## 规则一览（CD-001…CD-007）

| 规则 | 核对内容 | 严重级 | 依据类别 | 说明 |
|---|---|---|---|---|
| `CD-001` | 每行至少填写品名（`goodsName`）与总价（`amount`）中的一项 | `warn` | `derived-from-principle` | 仅核对字段填写 |
| `CD-002` | 商品编号为 10 位数字 | `warn` | `derived-from-principle` | `pattern` 可随税则位数调整，不判定归类正确性 |
| `CD-003` | 币制为 3 位大写字母代码（如 `CNY`/`RMB`/`USD`） | `warn` | `derived-from-principle` | 可在规则包中收紧 `pattern` 固定本机构口径 |
| `CD-004` | 单证编号在台账内唯一（忽略空白字符） | `warn` | `derived-from-principle` | 防止重复登记或抄错单证号 |
| `CD-005` | 毛重不小于净重（支持带单位如 `12.5KGS`） | `warn` | `derived-from-principle` | 缺毛重或净重的行不参与比较；无可比行时记入 `skipped` |
| `CD-006` | 已填写的申报日期可解析且不晚于核对日 | `warn` | `derived-from-principle` | 申报日期为空不报错（申报时免予填报） |
| `CD-007` | 品名栏不残留 `【`、`{{`、`XXX`、`待填`、`TBD` 等占位符 | `warn` | `derived-from-principle` | 词表可按本机构模板调整 |

## 依据标准

- 《中华人民共和国海关进出口货物报关单填制规范》（海关总署公告 2019 年第 18 号：CD-001、CD-002、CD-005、CD-007）。
- 《表示货币的代码》GB/T 12406—2022（CD-003）。
- 《中华人民共和国海关进出口货物申报管理规定》（CD-004、CD-006）。
