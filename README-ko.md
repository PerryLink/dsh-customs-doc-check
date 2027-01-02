# dsh-customs-doc-check

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (`0.4.1-alpha.1` PTC 기본 모드 호환) · Node `^24.22.3 || >=26.13.1` · 오프라인 로컬 읽기 전용 플러그인
<!-- /automd:compat -->

## 개요

`dsh-customs-doc-check`는 수출입 기업과 통관 서류 검토를 위한 DeepSeek Harness(DSH) 오프라인 읽기 전용 규칙 검증 플러그인입니다. JSON 또는 YAML 형식의 통관 신고 대장을 읽어 7개 규칙(`CD-001`–`CD-007`)으로 품명/금액 누락, 10자리 HS 코드 형식, 3자리 대문자 통화 코드, 서류 번호 중복, 총중량/순중량 역전, 미래 신고일, 템플릿 자리표시자 잔존을 점검하며 중·영문 열 이름을 17개 표준 필드로 자동 정규화합니다.

![dsh-customs-doc-check 도구 카드 스크린샷](docs/assets/dsh-customs-doc-check-tool-card-2026-12-13.png)

## 빠른 시작

1. 플러그인을 설치합니다:

```bash
dsh plugin --profile <name> add dsh-customs-doc-check
```

2. 오프라인 빠른 검증을 실행합니다(내장 샘플 `samples/quickstart/input/CD-001-unsafe.json`):

```bash
node samples/quickstart/run.mjs --check
```

예상 출력: `1 issue(s) — error 0, warn 1, info 0` (`skipped: 0`).

![빠른 시작 실행 스크린샷](docs/assets/quickstart.png)

3. DSH 세션에서 호출합니다:

```text
samples/quickstart/input/CD-001-unsafe.json을 customs_doc_check로 점검해 주세요.
```

## 핵심 기능

- **7개 통관 서류 규칙(`CD-001`–`CD-007`)**: 품명/금액 필수, 10자리 HS 코드 형식, 3자리 통화 코드, 서류 번호 유일성, 총중량 ≥ 순중량, 신고일 유효성, 자리표시자 검출을 지원합니다.
- **중·영문 헤더 자동 정규화**: 중·영문 별칭 열을 17개 표준 필드로 매핑합니다([docs/configuration.md](docs/configuration.md)).
- **단위 포함 중량 파싱 및 건너뜀 집계**: `12.5KGS` 같은 단위 문자열을 파싱하며, 비교 불가 행은 건너뛰고 `skipped`로 보고합니다.
- **외부 YAML 규칙 재정의 및 필터링**: `rulesFile`, `onlyRules`, `disabledRules`로 세밀하게 제어할 수 있습니다.

## 동작 방식

![dsh-customs-doc-check 워크플로 다이어그램](docs/assets/dsh-customs-doc-check-flow-v5-light.svg)

로컬 JSON/YAML 대장을 메모리에서 읽어 17개 표준 필드로 정규화한 뒤 `rules/customs-doc-check.yaml`의 활성 규칙을 평가하고 `error`, `warn`, `info`, `skipped` 집계를 읽기 전용 JSON으로 반환합니다.

## 명령어, 도구 및 UI

| 도구 | 권한 수준 | 주요 역할 |
| --- | --- | --- |
| `customs_doc_check` | `R0` (읽기 전용) | 로컬 JSON/YAML 통관 대장을 읽어 규칙 위반 상세와 집계를 반환 |

전체 파라미터와 17개 표준 필드 매핑은 [docs/configuration.md](docs/configuration.md)를 참조하세요.

## 구성

| 옵션 | 유형 | 기본값 | 설명 |
| --- | --- | --- | --- |
| `rulesFile` | `string` | `rules/customs-doc-check.yaml` | 사용자 지정 YAML 규칙 파일 경로 |
| `disabledRules` | `string[]` | `[]` | 비활성화할 규칙 ID 목록(예: `["CD-003"]`) |
| `onlyRules` | `string[]` | `[]` | 실행할 규칙 ID 허용 목록(비어 있지 않으면 `disabledRules`보다 우선) |
| `skipNotes` | `string` | `""` | 점검 요약에 첨부할 메모 |
| `timeoutMs` | `number` | `120000` | 단일 실행 타임아웃(밀리초) |

세부 스키마와 정규식 `pattern` 설정은 [docs/configuration.md](docs/configuration.md)를 참조하세요.

## 보안 경계, 권한 및 알려진 제한 사항

- **읽기 전용 및 완전 오프라인**: 지정된 로컬 대장과 규칙 파일만 읽으며 원본 파일 수정이나 네트워크 호출을 하지 않습니다.
- **세관 품목분류 및 공식 심사 대체 불가**: `CD-002`는 10자리 형식만 확인하며 세번 분류의 정확성이나 세관 공식 판정을 대체하지 않습니다.
- **빈 신고일 허용**: 신고 전 작성 단계에서는 신고일 공란이 허용되므로 `CD-006`은 입력된 날짜만 검증합니다.
- **중량 누락 행 건너뜀**: `CD-005`는 총중량과 순중량이 모두 있는 행만 비교하며, 비교 대상이 없으면 `skipped`로 기록합니다.

## 호환성

- **DeepSeek Harness**: `>=0.4.0-rc.1 <0.5.0-0` (`0.4.1-alpha.1` PTC 기본 모드 호환)
- **Node.js**: `^24.22.3 || >=26.13.1` (순수 ESM)
- **참조 기준**: 중국 해관총서 공고 2019년 제18호, GB/T 12406—2022

## 확장 및 고급 사용

- **사용자 지정 규칙 세트**: `rules/customs-doc-check.yaml`을 복사해 `CD-002` / `CD-003`의 `pattern`을 수정하고 `rulesFile`로 지정하세요.
- **CI 통합**: `node samples/quickstart/run.mjs --check`를 사전 점검 파이프라인에 연결할 수 있습니다.
- **연계 사용**: `dsh-hs-classify`, `dsh-import-customs-check`, `dsh-lc-doc-check` 등과 함께 활용할 수 있습니다.

## FAQ

**1. 신고일이 비어 있을 때 `CD-006` 경고가 발생하지 않는 이유는 무엇인가요?**  
신고서 작성 시점에는 신고일 공란이 허용되므로 입력된 날짜의 형식과 미래 날짜 여부만 검사합니다.

**2. `12.5KGS`처럼 단위가 포함된 중량도 인식하나요?**  
네. 단위 접미사를 자동 파싱해 수치를 비교합니다.

**3. HS 코드와 통화 코드만 검사할 수 있나요?**  
네. `onlyRules: ["CD-002", "CD-003"]`으로 설정하면 됩니다.

## 생태계 및 상호운용성

PerryLink DSH 플러그인 패밀리(`dsh-check-pack` 구성원)에 속합니다. 전체 목록은 [docs/family.md](docs/family.md)를 참조하세요.

## 개발 및 라이선스

```bash
pnpm install
pnpm run build
pnpm run check
```

`pnpm run check`는 `typecheck`, `test`, `check:citations`, `check:readmes`, `verify:self-contained`, `check:lockfile`을 실행합니다. [Apache-2.0](LICENSE) 라이선스로 배포됩니다.

<!-- automd:footer -->
© PerryLink · [Apache-2.0](LICENSE)
<!-- /automd:footer -->
