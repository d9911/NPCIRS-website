<div align="center">
  <img src="../apps/web/public/favicon.svg" width="104" height="104" alt="NPCIRS 로고">

  # NPCIRS

  <!-- TODO: NPCIRS 약어의 뜻 -->

  **혈액 공급 계획, 지역마다 표 하나.**

  러시아 연방의 모든 구성 주체와 연방 기관 산하 조직의 혈액 제제 공급량과 가격을 Word에서 불러오고 다시 Word로 인쇄합니다.

  [English](../README.md) · [Русский](README.ru.md) · [Español](README.es.md) · [한국어](README.ko.md)

  [![실행](https://img.shields.io/badge/실행-make%20dev-e11d48?style=for-the-badge)](#빠른-시작)
  [![CI](https://github.com/d9911/NPCIRS-website/actions/workflows/ci.yml/badge.svg)](https://github.com/d9911/NPCIRS-website/actions/workflows/ci.yml)
  [![MIT](https://img.shields.io/badge/License-MIT-c9513e)](../LICENSE)

  <img src="images/desktop-en-dark.jpg" alt="어두운 테마의 대시보드" width="100%">

  <img src="images/phone-ru-light.jpg" alt="휴대폰의 공급 가능량 화면, 밝은 테마, 러시아어" width="32%">
  <img src="images/phone-ko-dark.jpg" alt="휴대폰의 대시보드, 어두운 테마, 한국어" width="32%">
</div>

## 주요 기능

| | |
| --- | --- |
| **대시보드** | 지역, 조직, 혈액 제제별 합계와 공급 계획 블록, 공급량 상위 지역, 과제 구조. |
| **공급 가능량** | r1022 분류표의 구성 주체 85곳과 연방 기관 72곳을 검색할 수 있습니다. 하나를 고르면 산하 조직을 스프레드시트처럼 편집합니다. |
| **입력 즉시 검사** | 검증 숫자를 포함한 INN, `NUMERIC(17,6)` 형식의 숫자, 필수 이름. 잘못된 칸이 있으면 저장할 수 없습니다. |
| **Word 입출력** | `.docx` 표(인쇄 서식 또는 단순 표)를 불러오고 공식 서식 «СВЕДЕНИЯ о возможностях организаций…»를 인쇄합니다. |
| **안전한 저장** | 표 전체를 한 번의 트랜잭션으로 저장합니다. 저장하지 않은 행이 있으면 떠나기 전에 묻습니다. |
| **네 가지 언어, 두 가지 테마** | 영어, 러시아어, 스페인어, 한국어; 밝은 유리와 어두운 유리. |
| **PWA** | 앱으로 설치할 수 있고, 목록과 통계는 오프라인에서도 볼 수 있습니다. |

<img src="images/desktop-ru-light.jpg" alt="밝은 테마의 공급 가능량 표" width="100%">

## 빠른 시작

Node.js 24 이상과 Docker가 필요합니다.

```bash
make install
make dev      # Docker의 Postgres, :3010의 API, http://localhost:5180의 웹
```

전체 스택을 Docker로 실행할 수도 있습니다.

```bash
make up       # http://localhost:8090
```

처음 실행하면 API가 테이블을 만들고 분류표를 불러오며, `SEED_DEMO=true`이면 데모 조직 몇 곳도 넣습니다. 데모 조직의 이름, 주소, INN은 지어낸 값입니다.

## 명령

| 명령 | 하는 일 |
| --- | --- |
| `make dev` | Docker의 Postgres, 자동 재시작되는 API와 웹 |
| `make db` / `make db-stop` | Postgres만 시작하거나 중지 |
| `make db-reset` | 데이터베이스 볼륨을 지우고 Postgres를 다시 시작 |
| `make up` / `make down` / `make logs` | Docker 스택 |
| `make check` | 타입 검사, 린트(ESLint, Prettier, Steiger), 테스트: CI와 같은 검사 |
| `make build` | 두 앱의 프로덕션 빌드 |
| `make format` | Prettier와 ESLint 자동 수정 |
| `make deploy-vercel` | 웹 앱을 Vercel에 배포 (`VITE_API_URL`에 공개 API 필요) |

## API

```bash
curl localhost:3010/api/regions                                  # 구성 주체와 연방 기관
curl localhost:3010/api/regions/0100000000/suppliers             # 한 지역의 조직
curl -X PUT localhost:3010/api/regions/0100000000/suppliers \
  -H 'Content-Type: application/json' \
  -d '{"rows":[{"name":"Blood centre","inn":"7707083893","plasmaMax":"12.5"}]}'
curl -o form.docx localhost:3010/api/regions/0100000000/suppliers/export.docx
curl -X POST localhost:3010/api/suppliers/import \
  -H 'Content-Type: application/octet-stream' --data-binary @form.docx
curl localhost:3010/api/stats
```

`PUT`은 지역의 표를 통째로 바꿉니다. `id`가 있는 행은 수정되고, 없는 행은 추가되며, 빠진 행은 삭제됩니다. 가져오기는 파일을 읽기만 하고, 사용자가 저장해야 데이터베이스에 들어갑니다.

요구 사항은 길이가 10이고 `0` 또는 `13`으로 시작하는 코드를 고르라고 합니다. 함께 제공된 분류표에서는 구성 주체 코드 대부분이 1–9로 시작하므로, 이 규칙을 그대로 따르면 85곳 중 6곳만 남습니다. API는 규칙의 의도를 따릅니다: 구성 주체 코드 `NNN0000000`와 현재 유효한 연방 기관 `13…`.

## 기능 프로필

`VITE_FEATURE_PROFILE`(`production` 또는 `development`)로 Word 가져오기, Word 인쇄, 카드 기울기를 켜고 끕니다. `apps/web/src/shared/config/features.ts`를 참고하세요.

## 개발

각 앱에는 자체 `package.json`이 있고 루트 `Makefile`이 이를 실행합니다. 웹 앱은 [Feature-Sliced Design](https://feature-sliced.design)을 따릅니다.

| 레이어 | 내용 |
| --- | --- |
| `app` | 라우터, 페이지 골격, 전역 스타일과 토큰 |
| `pages` | 대시보드, 공급 가능량, 섹션 임시 페이지, 404 |
| `widgets` | 사이드 메뉴, 지역 목록, 조직 표 |
| `features` | Word 가져오기, Word 인쇄, 테마, 언어, 설치 |
| `entities` | 지역, 공급 조직 |
| `shared` | HTTP 클라이언트, 설정, i18n, 유틸리티, UI 키트 |

요구 사항과 r1022 분류표는 [docs/spec](spec)에 있습니다. 변경 내역은 [CHANGELOG.md](CHANGELOG.md)에 있습니다.

## 라이선스

[MIT](../LICENSE) © 2022–2026 d9911
