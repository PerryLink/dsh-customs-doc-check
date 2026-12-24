# dsh-customs-doc-check

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![DSH plugin](https://img.shields.io/badge/dsh--plugin-✅-green)](https://github.com/topics/dsh-plugin)

[中文](README.md) | [English](README-en.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-alpha.1 <0.5.0-0` · Node `>=24.9.0 <25` · ऑफ़लाइन स्थानीय केवल-पढ़ने वाला प्लगइन
<!-- automd:compat -->

<!-- automd:npm-downloads -->
> npm कुल डाउनलोड: **6,287** (2026-10-07 से 2026-12-21, [आधिकारिक API](https://api.npmjs.org/downloads/point/2026-10-07:2026-12-21/dsh-customs-doc-check); npm आधिकारिक गणना, CI/मिरर/बॉट सहित)
<!-- /automd:npm-downloads -->

## अवलोकन

`dsh-customs-doc-check` दाखिल करने से पहले JSON या YAML सीमा शुल्क घोषणा खाता-बही की समीक्षा करने के लिए DeepSeek Harness (DSH) हेतु एक ऑफ़लाइन, केवल-पढ़ने वाला नियम-जांच प्लगइन है। इसमें 7 कॉन्फ़िगर करने योग्य नियम (`CD-001` से `CD-007`) शामिल हैं और यह सामान्य चीनी व अंग्रेज़ी कॉलम हेडर को 17 मानक फ़ील्ड में सामान्यीकृत करता है।

![dsh-customs-doc-check tool card screenshot](docs/assets/dsh-customs-doc-check-tool-card-2026-12-13.png)

## त्वरित शुरुआत

### 1. प्लगइन इंस्टॉल करें

```bash
dsh plugin --profile <name> add dsh-customs-doc-check
```

या सीधे Git चैनल से इंस्टॉल करें:

```bash
dsh plugin --profile <name> add github:PerryLink/dsh-customs-doc-check
```

### 2. ऑफ़लाइन त्वरित जांच चलाएँ

रिपॉज़िटरी में `samples/quickstart/input/CD-001-unsafe.json` पर एक न्यूनतम नमूना शामिल है:

```bash
node samples/quickstart/run.mjs --check
```

अपेक्षित सारांश आउटपुट: `1 issue(s) — error 0, warn 1, info 0` (`skipped: 0`).

![Quickstart run screenshot](docs/assets/quickstart.png)

### 3. DSH सत्र के अंदर चलाएँ

अपनी खाता-बही फ़ाइल पर `customs_doc_check` चलाने के लिए DeepSeek Harness से कहें:

```text
Run customs_doc_check on samples/quickstart/input/CD-001-unsafe.json.
```

## मुख्य क्षमताएँ

- **7 कॉन्फ़िगर करने योग्य सीमा शुल्क नियम (`CD-001`–`CD-007`)**: लापता वस्तु नाम/राशि, गैर-10-अंक HS कोड, अमान्य मुद्रा कोड, डुप्लिकेट दस्तावेज़ ID, सकल-बनाम-शुद्ध वजन व्युत्क्रमण, भविष्य की घोषणा तिथि और प्लेसहोल्डर्स चिह्नित करता है।
- **द्विभाषी हेडर सामान्यीकरण**: सामान्य चीनी और अंग्रेज़ी कॉलम उपनामों को स्वचालित रूप से 17 मानक फ़ील्ड में मैप करता है।
- **इकाई-जागरूक वजन पार्सिंग**: `12.5KGS` जैसी इकाइयों वाले वजन स्ट्रिंग पार्स करता है और तुलना योग्य पंक्तियाँ न होने पर `CD-005` को `skipped` चिह्नित करता है।
- **बाहरी YAML ओवरराइड और नियम फ़िल्टरिंग**: `rulesFile`, `onlyRules` और `disabledRules` का समर्थन करता है।

## यह कैसे काम करता है

![dsh-customs-doc-check workflow diagram](docs/assets/dsh-customs-doc-check-flow-v5-light.svg)

1. लक्ष्य JSON या YAML खाता-बही को मेमोरी में स्थानीय रूप से लोड करता है।
2. पंक्ति संदर्भ बनाए रखते हुए चीनी और अंग्रेज़ी हेडर को 17 मानक फ़ील्ड में सामान्यीकृत करता है।
3. `rules/customs-doc-check.yaml` (या कस्टम `rulesFile`) से सक्षम नियमों का मूल्यांकन करता है।
4. `error`, `warn`, `info` और `skipped` गिनती के साथ संरचित JSON रिपोर्ट लौटाता है।

## कमांड, टूल और UI

प्लगइन DeepSeek Harness में 1 केवल-पढ़ने वाला (`R0`) टूल पंजीकृत करता है:

| टूल नाम | अनुमति स्तर | उद्देश्य |
| --- | --- | --- |
| `customs_doc_check` | `R0` (केवल-पढ़ने के लिए) | स्थानीय JSON/YAML सीमा शुल्क घोषणा खाता-बही पढ़ता है और निष्कर्ष लौटाता है |

पूर्ण इनपुट पैरामीटर और सभी 7 नियम परिभाषाओं के लिए [docs/configuration.md](docs/configuration.md) देखें।

## कॉन्फ़िगरेशन

मुख्य प्लगइन कॉन्फ़िगरेशन विकल्प नीचे सारांशित हैं:

| कुंजी | प्रकार | डिफ़ॉल्ट | विवरण |
| --- | --- | --- | --- |
| `rulesFile` | `string` | `rules/customs-doc-check.yaml` | कस्टम YAML नियम फ़ाइल का पथ |
| `disabledRules` | `string[]` | `[]` | अक्षम किए जाने वाले नियम ID (जैसे `["CD-003"]`) |
| `onlyRules` | `string[]` | `[]` | चलाने वाले नियम ID की अनुमति सूची; खाली न होने पर `disabledRules` पर प्राथमिकता |
| `skipNotes` | `string` | `""` | जांच सारांश में संलग्न वैकल्पिक नोट |
| `timeoutMs` | `number` | `120000` | मिलीसेकंड में प्रति-रन टाइमआउट सीमा |

पूर्ण स्कीमा के लिए [docs/configuration.md](docs/configuration.md) देखें।

## सुरक्षा सीमाएँ, अनुमतियाँ और ज्ञात सीमाएँ

- **केवल-पढ़ने के लिए और पूरी तरह ऑफ़लाइन**: स्रोत फ़ाइलों को कभी संशोधित नहीं करता, कोई नेटवर्क कॉल नहीं करता।
- **आधिकारिक वर्गीकरण का विकल्प नहीं**: `CD-002` केवल 10-अंकीय सिंटैक्स जांचता है; सभी अंतर्निहित नियम सलाहकार `warn` निष्कर्ष उत्सर्जित करते हैं।
- **खाली घोषणा तिथियाँ अनुमत**: GACC घोषणा सं. 18 (2019) के अनुसार प्रस्तुति के समय घोषणा तिथि मुक्त है।
- **लापता वजन वाली पंक्तियाँ छोड़ी जाती हैं**: `CD-005` केवल उन्हीं पंक्तियों की तुलना करता है जहाँ सकल और शुद्ध दोनों वजन मौजूद हैं।

## संगतता

- **DeepSeek Harness**: `>=0.4.0-alpha.1 <0.5.0-0`
- **Node.js**: `>=24.9.0 <25` (शुद्ध ESM)
- **संदर्भ मानक**: GACC घोषणा सं. 18 (2019), GB/T 12406—2022

## विस्तार और उन्नत उपयोग

- **कस्टम नियम सेट**: `rules/customs-doc-check.yaml` की प्रतिलिपि बनाएँ और `rulesFile` इंगित करें।
- **CI एकीकरण**: `node samples/quickstart/run.mjs --check` चलाएँ।
- **बंडल संयोजन**: `dsh-check-pack` `finance` डोमेन का हिस्सा; `dsh-hs-classify`, `dsh-import-customs-check` और `dsh-lc-doc-check` के साथ जुड़ता है।

## सामान्य प्रश्न

**1. घोषणा तिथि खाली होने पर `CD-006` चेतावनी क्यों नहीं देता?**  
GACC विनिर्देशों के अनुसार, प्रस्तुति के समय तिथि मुक्त होती है; इसलिए `CD-006` केवल भरी गई तिथियों को मान्य करता है।

**2. क्या `CD-005` `12.5KGS` जैसी इकाइयों वाले वजन को संभालता है?**  
हाँ। `KGS` जैसे इकाई प्रत्यय स्वचालित रूप से पार्स किए जाते हैं।

**3. क्या मैं केवल HS कोड और मुद्रा जांच चला सकता हूँ?**  
हाँ। `onlyRules: ["CD-002", "CD-003"]` सेट करें।

## पारिस्थितिकी तंत्र और अंतरसंचालनीयता

यह प्लगइन PerryLink DSH प्लगइन परिवार (`dsh-check-pack` `finance` डोमेन) से संबंधित है। [docs/family.md](docs/family.md) में 99 प्लगइन सूची देखें।

## विकास और लाइसेंस

### स्थानीय विकास और सत्यापन

```bash
pnpm install
pnpm run build
pnpm run check
```

`pnpm run check` `typecheck`, `test`, `check:citations`, `check:readmes`, `verify:self-contained` और `check:lockfile` चलाता है।

### लाइसेंस

[Apache-2.0](LICENSE) लाइसेंस के तहत।

<!-- automd:footer -->
