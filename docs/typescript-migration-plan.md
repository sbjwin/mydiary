# 📘 MyDiary 전체 TypeScript 전환 검토 및 구현 계획서

> **문서 목적**: `mydiary` 프로젝트 전체를 TypeScript(`.ts`/`.tsx`) 기반으로 전환할 경우의 **용량(배포 앱·디스크·소스·Git)**과 **시간(마이그레이션 공수·일상 검증·CI/빌드 시간)**을 실측 데이터로 검토하고, 단계별 실행 로드맵을 정의한 기술 계획서입니다.  
> **작성일**: 2026-12-09  
> **기준 버전**: `mydiary` v2.7.1 (React Native 0.86.0 / Expo 57.0.0 / TypeScript 6.0.3)  
> **확정 전략**: **옵션 A (전면 `strict: true` 전환)** + **방식 2 (5개 Phase별 단기 PR 순차 병합)**  
> **총괄 관리자**: 성백진 (`Sung Baekjin` / `sbjwin4271@gmail.com`)

---

## 1. 핵심 요약 (Executive Summary)

* **용량 영향 — 사실상 0 (제약 요인 아님)**
  * **최종 배포 앱 (APK / AAB / IPA)**: **+0 B (0%)** (`babel-preset-expo`가 번들링 단계에서 타입 구문을 100% 제거한 뒤 Hermes 바이트코드로 컴파일함. 단, 런타임 코드를 생성하는 `enum`/`namespace` 대신 `type`/`interface`/`as const` 사용 전제).
  * **`node_modules` 개발 의존성**: **+0 ~ +0.1 MB (≈0%)** (`typescript` 23.22 MB, `@types/*` 3.17 MB, `@typescript-eslint/*`가 이미 설치되어 있음).
  * **소스 코드 (`src/` + `__tests__/`)**: **+70 ~ +120 KB (+12~18%)** 수준 증가.
* **시간 영향 — 초기 전환 공수와 크로스플랫폼 동기화 비용이 핵심 변수**
  * **초기 전환 공수** (앱 35개 + 테스트 7개 = **42개 파일, 16,151줄** 기준):
    * **옵션 A (전면 `strict: true` 전환)**: AI 페어 프로그래밍 **4.5 ~ 7.5시간** (3~5세션 분할 권장) / 개발자 단독 수작업 **24 ~ 40시간 (3~5 영업일)**.
    * **옵션 B (단계적 Soft → Strict 전환)**: 1차 `strict: false` 전환 AI **2 ~ 3.5시간** (단독 12~18시간) + 2차 `strict` 강화 AI **2.5 ~ 4시간**.
    * **옵션 C (현행 ADR-001 확장 — 핵심 7개 파일 `// @ts-check`)**: AI **1 ~ 1.5시간** (단독 4~8시간).
  * **일상 검증(`npm run gate`) 실행 시간**: `tsc --noEmit`(+5.5~8.5초) 및 구문 기반 TS 린트/테스트 증가(+4~11초)로 회당 **약 +10 ~ +19초 (+13~24%)** 증가. Metro Fast Refresh 및 Android/iOS 네이티브 릴리즈 빌드(5~15분)에는 체감 변화가 없습니다.

---

## 2. 현재 코드베이스 실측 현황 (Baseline)

2026-12-09 기준 `node_modules`, `.git`, `android`, `ios`, `.expo`, `coverage`, `dist`를 제외한 전체 JS/TS 파일 실측 통계입니다.

| 구분 | 파일 수 | 라인 수 (LOC) | 디스크 크기 | 전환 대상 여부 |
|---|---:|---:|---:|---|
| **앱 화면 (`src/screens/`)** | 8 | 8,198줄 | 302.4 KB | ✅ 필수 (`.tsx`) |
| **서비스 (`src/services/`)** | 4 | 2,309줄 | 130.1 KB | ✅ 필수 (`.ts`) |
| **데이터베이스 (`src/database/`)** | 1 | 732줄 | 28.0 KB | ✅ 필수 (`.ts`) |
| **모달 컴포넌트 (`src/components/modals/`)** | 7 | 2,453줄 | 85.8 KB | ✅ 필수 (`.tsx`) |
| **공용 컴포넌트 (`src/components/`)** | 7 | 782줄 | 22.6 KB | ✅ 필수 (`.tsx`) |
| **테마·컨텍스트·훅·유틸** | 7 | 682줄 | 20.5 KB | ✅ 필수 (`.ts`/`.tsx`) |
| **루트 진입점 (`App.js`, `index.js`)** | 2 | 179줄 | 6.7 KB | `App.tsx` 전환 / `index.js` 유지 권장 |
| **앱 런타임 소계** | **36** | **15,335줄** | **596.1 KB** | **35개 전환 (15,331줄)** |
| **테스트 (`__tests__/`, `jest.setup.js`)** | 9 *(1개 이미 `.tsx`)* | 896줄 | 35.4 KB | ✅ 7개 테스트 파일 전환 (`App.test.tsx` 기전환, `jest.setup.js` 유지 가능) |
| **자동화 스크립트 (`scripts/`, `.agents/scripts/`)** | 5 | 1,168줄 | 55.2 KB | ⚪ `.js` 유지 권장 (Node.js 직접 실행용) |
| **도구 설정 (`babel/metro/jest/eslint/prettier`)** | 5 | 25줄 | 0.7 KB | ⚪ `.js` 유지 필수 (CommonJS 도구 표준) |
| **전체 합계** | **55** | **17,424줄** | **674.1 KB** | **실질 전환 대상: 42개 파일 (16,151줄)** |

### 사전 TypeScript 인프라 점검 결과

* **기설치 개발 의존성** ([package.json](../package.json)): `typescript` (`~6.0.3`), `@react-native/typescript-config` (`0.86.0`), `@types/react` (`^19.2.0`), `@types/jest` (`^29.5.13`), `@types/node` (`^26.6.3`), `@types/react-test-renderer` (`^19.1.0`)가 이미 설치되어 있으며, [tsconfig.json](../tsconfig.json)은 `expo/tsconfig.base`를 상속 중입니다.
* **ESLint TS 파서 기내장**: `@react-native/eslint-config` 하위에 `@typescript-eslint/parser` 및 `@typescript-eslint/eslint-plugin`이 `node_modules`에 이미 포함되어 있습니다.
* **운영 `dependencies` 타입 지원 (20개 중 19개 실질 100% 지원)**:
  * 자체 `.d.ts` 내장(18개): `@expo/vector-icons`, `@react-native-async-storage/async-storage`, `@react-native-google-signin/google-signin`, `@react-navigation/*` (3종), `expo`, `expo-file-system`, `expo-font`, `expo-haptics`, `expo-print`, `expo-sharing`, `jszip`, `react-native`, `react-native-calendars`, `react-native-gesture-handler`, `react-native-safe-area-context`, `react-native-screens`.
  * `@types/*` 설치 완료(1개): `react` (`@types/react`).
  * 타입 미제공(1개): `react-native-vector-icons` — 다만 앱 소스(`src/`, `App.js`, `__tests__/`)에서 직접 참조하는 곳이 전혀 없으며 `@expo/vector-icons`만 사용합니다.

---

## 3. 용량 정밀 검토 (Storage & Bundle Impact)

| 용량 항목 | 현재 실측값 | TS 전환 후 예상치 | 증감량 (증감률) | 기술적 근거 |
|---|---:|---:|---:|---|
| **배포 앱 용량 (APK / AAB / IPA)** | 기준값 | 동일 | **+0 B (0%)** | `babel-preset-expo`가 번들링 시 TS 타입을 100% 제거한 뒤 Metro → Hermes 바이트코드로 컴파일합니다. `enum`/`namespace`를 금지하고 `type`/`interface`/`as const`만 사용하면 런타임 코드 크기는 변하지 않습니다. |
| **`node_modules` 개발 의존성** | **407.76 MB**<br>*(TS 23.22 MB + `@types` 3.17 MB 포함)* | 407.76 ~ 407.90 MB | **+0 ~ +0.1 MB (≈0%)** | TS 컴파일러, `@types/*`, `@typescript-eslint/*`가 이미 설치되어 있어 추가 패키지가 사실상 불필요합니다. |
| **소스 코드 (`src/` + `__tests__/`)** | **0.59 MB** *(~604 KB)* | 0.66 ~ 0.71 MB | **+70 ~ +120 KB (+12~18%)** | 도메인/네비게이션/테마 타입 정의(`src/types/*.ts`, ~15 KB) 및 컴포넌트 Props·함수 시그니처(+1,800~2,600줄) 추가분입니다. |
| **Git 저장소 (`.git`)** | **73.33 MB** | 73.6 ~ 74.1 MB | **+0.3 ~ +0.8 MB (+0.4~1.1%)** | 파일 확장자 변경(`git mv`) 및 타입 정의 diff의 zlib pack 압축 증가분으로 미미합니다. |
| **증분 타입 캐시 (`.tsbuildinfo`, 선택)** | 0 KB | 150 ~ 350 KB | **+0.2 ~ +0.35 MB** | `incremental: true` 활성화 시 로컬 캐시 전용 파일(`.gitignore` 제외 대상). |

> **용량 결론**: 최종 사용자가 설치하는 앱(APK/IPA) 크기 증가는 **0바이트**이고, 개발 PC 디스크 용량 변화도 무시할 수준이므로 **용량은 TypeScript 전환의 제약 요인이 아닙니다.**

---

## 4. 시간 정밀 검토 (Effort & Runtime Impact)

### 4-1. 전환 전략 옵션 비교 (초기 마이그레이션 공수)

전환 대상 42개 파일(16,151줄) 중 대형 화면 2개(`WeeklyPlanScreen.js` 1,871줄, `StudentDetailScreen.js` 1,507줄 — 앱 런타임 코드의 22%)와 핵심 서비스(`Database.js`, `HwpxExportService.js`, `PrintService.js`, `DocxExportService.js`)에 주요 공수가 집중됩니다.

| 전략 옵션 | 범위 및 엄격도 | AI 페어 소요 시간 | 개발자 단독 수작업 시간 | 특징 및 트레이드오프 |
|---|---|---:|---:|---|
| **옵션 A (권장)**<br>전면 `strict` 전환 | 42개 파일 `.ts`/`.tsx` 전환 + `strict: true` + 도메인·네비게이션 타입 + CI/감사/문서 갱신 | **4.5 ~ 7.5시간**<br>*(3~5세션 분할 권장)* | **24 ~ 40시간**<br>*(3 ~ 5 영업일)* | 타입 안전성과 회귀 버그 차단 효과 극대화. `WeeklyPlanScreen`·`StudentDetailScreen` 정밀 타입화 필요. |
| **옵션 B**<br>단계적 Soft → Strict | 42개 파일 먼저 `strict: false`로 `.ts`/`.tsx` 전환 후 모듈별 순차 `strict` 활성화 | **1차: 2 ~ 3.5시간**<br>*(2차 strict화 +2.5~4시간)* | **1차: 12 ~ 18시간**<br>*(1.5 ~ 2.5 영업일)* | 빠르게 확장자를 전환할 수 있으나 1차 상태에선 `any`가 남아 타입 검증 이점이 제한됨. |
| **옵션 C (현행 ADR-001 확장)**<br>핵심 코어 JSDoc `@ts-check` | `Database`, 4개 `services`, 2개 `utils` (7개 핵심 파일)에만 `// @ts-check` + JSDoc 적용 | **1 ~ 1.5시간** | **4 ~ 8시간**<br>*(0.5 ~ 1 영업일)* | 파일명 변경 및 대규모 diff가 없고, 데스크톱(`mydiary-desktop`)과 코드 동기화 마찰이 최소. |

### 4-2. 옵션 A 세부 Phase별 공수 분해 (AI 페어 기준)

| 단계 | 대상 파일 및 규모 | 예상 시간 | 핵심 작업 및 난이도 포인트 |
|---|---|---:|---|
| **Phase 0: 기반 설정** | `tsconfig.json`, `src/types/*`, `audit-project.js`, `package.json` | 30 ~ 45분 | 도메인 모델(`Student`, `StudentTerm`, `ClassRecord`, `WeeklyPlan`, `BackupPayload`) 및 네비게이션 타입 확정 |
| **Phase 1: 유틸·훅·테마** | 7개 파일 (682줄) | 25 ~ 40분 | `THEME_PRESETS` 및 `getTheme()` 반환 타입 추론 (`as const` 활용) |
| **Phase 2: DB·서비스 코어** | 5개 파일 (3,041줄) | 50 ~ 80분 | `Database.ts` 구버전 데이터 lazy 마이그레이션 방어 타입, `HwpxExportService`/`DocxExportService`/`PrintService` 옵션 타입, Google Drive API 응답 타입 |
| **Phase 3: 공용·모달 컴포넌트** | 14개 파일 (3,235줄) | 50 ~ 80분 | 7개 모달 Props/콜백 인터페이스, `ToastProvider` 컨텍스트 타입, `StyleProp<ViewStyle>` 정리 |
| **Phase 4: 8대 화면 + `App.tsx`** | 9개 파일 (8,373줄) | 90 ~ 150분 | `WeeklyPlanScreen`(1,871줄)·`StudentDetailScreen`(1,507줄) 상태·라우트 파라미터·`FlatList`/`Calendar` 타입, `@expo/vector-icons` 아이콘명 타입 |
| **Phase 5: 테스트 & 게이트 검증** | 7개 테스트 파일 (820줄) + `npm run gate` | 30 ~ 50분 | Jest 모킹 타입(`jest.MockedFunction`), 전체 8개 스위트 43개 테스트 + ESLint + `tsc --noEmit` 0오류 검증 |
| **Phase 6: CI & 문서 동기화** | GitHub Actions 3개 + `docs/`·스킬 문서 | 20 ~ 30분 | `ADR-006`(ADR-001 대체), 코딩 표준, 워크플로 3종에 `typecheck` 단계 반영 |
| **합계** | **42개 코드 + 설정/문서** | **약 4.5 ~ 7.5시간** | |

### 4-3. 전환 후 일상 검증·빌드 시간 실측 비교

로컬 환경에서 직접 측정한 현행 소요 시간과 TypeScript 전면 전환 후 예상 변화입니다.

| 검증/빌드 작업 | 현재 실측 시간 | TS 전환 후 예상 시간 | 변화량 | 비고 |
|---|---:|---:|---:|---|
| **`npx tsc --noEmit`** *(신규 게이트)* | **4.05초** *(현재 `.tsx` 1개만 검사)* | **5.5 ~ 8.5초**<br>*(증분 캐시 시 1.5 ~ 3.0초)* | **+5.5 ~ 8.5초** | 기존 `npm run gate`에 미포함 → `typecheck` 추가 시 순증분 |
| **`npm run lint` (ESLint)** | **43.37초** | **46 ~ 51초** | **+3 ~ +8초 (+7~18%)** | 구문 기반 `@typescript-eslint` 유지 기준 *(주의: `parserOptions.project` 타입 인식 린트까지 켜면 +20~40초 급증하므로 비권장)* |
| **`npm test` (Jest 8스위트/43테스트)** | **27.20초** | **28 ~ 30초** | **+1 ~ +3초 (+4~10%)** | `babel-preset-expo`가 TS를 단순 스트립하므로 `ts-jest` 대비 오버헤드가 매우 적음 |
| **`npm run audit`** | **8.73초** | **8.7 ~ 9.2초** | **+0 ~ +0.5초** | 파일 스캔 확장자(`.ts`/`.tsx`) 추가 영향 미미 *(내부 `eslint`/`jest` 재실행 포함 시간 기준)* |
| **`npm run gate` 총합** *(typecheck + lint + test + audit)* | **~79초** | **~89 ~ 98초** | **+10 ~ +19초 (+13~24%)** | 로컬/CI 품질 게이트 1회 실행 기준 |
| **Metro 개발 서버 / Fast Refresh** | 수백 ms | 거의 동일 | **+< 50 ms (체감 0%)** | 단일 파일 단위 Babel 타입 스트립만 수행 |
| **Android APK / iOS IPA 릴리즈 빌드** | 5 ~ 15분 | 거의 동일 | **+1 ~ +3초 (체감 0%)** | Gradle/NDK/Xcode 네이티브 컴파일이 98% 이상 차지 |

---

## 5. 프로젝트 특화 검토 및 주의사항

1. **기존 아키텍처 결정(`ADR-001`) 개정 필요**
   * 현재 [decisions.md](./decisions.md)의 **ADR-001**("순수 JavaScript 유지 및 전면 TypeScript 전환 보류")과 [coding-standards.md](./coding-standards.md) 5항이 전면 `.ts`/`.tsx` 전환 보류를 명시하고 있습니다.
   * 전환을 승인·진행할 경우 **ADR-006으로 ADR-001을 공식 대체(`Superseded`)**하고 코딩 표준 5항을 갱신해야 합니다.
2. **크로스플랫폼 동기화 (`mydiary` ↔ `mydiary-desktop`) 마찰 검토**
   * [cross-platform-sync.md](./cross-platform-sync.md)에 따라 `Database`, `PrintService`, `HwpxExportService`, `DocxExportService` 4개 핵심 모듈을 데스크톱 앱과 양방향 1:1 동기화 중입니다.
   * 모바일만 TS로 전환하고 데스크톱이 JS로 남아 있으면, 향후 공통 로직 수정 시 타입 주석 변환 작업이 추가됩니다. 데스크톱 앱도 추후 TS로 전환할지 결정이 필요합니다.
3. **감사 하네스([audit-project.js](../scripts/audit-project.js)) `.js` 하드코딩 수정 필수**
   * 현재 `audit-project.js`의 `getAllFiles()`가 `.js`와 `.jsx`만 수집합니다.
   * 이를 `.ts`/`.tsx`까지 포함하도록 수정하지 않으면, TS 전환 후 감사 항목 3·4·5번(초거대 화면, 하드코딩 색상, 중복 코드)이 0개 파일을 검사하고 거짓 통과합니다.
4. **네이티브 진입점 안전성 (`index.js` 유지 + `App.tsx` 전환)**
   * [android/app/build.gradle](../android/app/build.gradle)은 `expo/scripts/resolveAppEntry`를 사용하지만, 루트 [index.js](../index.js)(4줄)를 그대로 유지하고 `App.tsx`를 import하는 방식이 Android/iOS 네이티브 번들링 회귀 위험을 0으로 만듭니다.
5. **스크립트 및 설정 파일은 `.js` 유지 권장**
   * `scripts/*.js`(4개), `.agents/scripts/pre-tool-guard.js`, `babel/metro/jest/eslint/prettier` 설정 파일은 Node.js 직접 실행 및 CommonJS 도구 호환을 위해 `.js`로 유지하는 것이 안전합니다.

---

## 6. 퇴근 후 5세션 분할 스케줄 · 단계적 브랜치 전략 (방식 2 확정) 및 토큰 절감 가이드

한 세션에서 42개 파일(16,151줄)을 몰아서 전환하면 컨텍스트가 포화되어 토큰 소모가 2~3배 급증하고 대형 화면 검토 품질이 저하됩니다. 따라서 **Phase별 단기 PR(총 5개 PR)로 쪼개어 "작은 단위 변환 → 즉시 검증 → 안전하게 `main` 병합"**을 반복하는 **방식 2**로 진행합니다.

### 6-1. 단계적 브랜치 & PR 순서 (총 5개 PR / 퇴근 후 5세션)

| 회차 | 브랜치명 (PR 단위) | 포함 Phase 및 대상 | 예상 시간 | 토큰 비중 |
|---:|---|---|---:|---:|
| **1일차 (PR 1)** | `feat/ts-phase0-1-foundation` | **Phase 0 + Phase 1**: `tsconfig.json`, `src/types/*`, `audit-project.js`, 유틸·훅·테마 7개 (682줄) | **약 1시간** | ~15% |
| **2일차 (PR 2)** | `feat/ts-phase2-core` | **Phase 2**: `Database.ts` + 4대 서비스 (5개, 3,041줄) | **약 1 ~ 1.5시간** | ~20% |
| **3일차 (PR 3)** | `feat/ts-phase3-components` | **Phase 3**: 공용 7개 + 모달 7개 컴포넌트 (14개, 3,235줄) | **약 1 ~ 1.5시간** | ~20% |
| **4일차 (PR 4)** | `feat/ts-phase4a-screens` | **Phase 4 (전반)**: 소·중형 6개 화면 + `App.tsx` (7개, 4,995줄) | **약 1 ~ 1.5시간** | ~20% |
| **5일차 (PR 5)** | `feat/ts-phase4b-final` | **Phase 4 (후반) + Phase 5~6**: 대형 2개 화면(`WeeklyPlanScreen`, `StudentDetailScreen`, 3,378줄) + 테스트 7개 + CI·문서 | **약 1.5 ~ 2시간** | ~25% |

> **방식 2가 안전한 기술적 이유**
> * **JS/TS 무결점 공존 (`allowJs: true`)**: [tsconfig.json](../tsconfig.json)이 상속하는 `expo/tsconfig.base`는 `allowJs: true`(`checkJs: false`)를 기본 제공합니다. 전환된 `.ts`/`.tsx` 파일은 `strict: true`로 엄격 검사되고 미전환 `.js` 파일은 그대로 정상 동작하므로, 매 PR 병합 후에도 `main`은 항상 100% 빌드·배포 가능한 상태를 유지합니다.
> * **리뷰·CI·충돌 최적화**: PR당 변경 범위가 5~14개 파일로 제한되어 [quality-check.yml](../.github/workflows/quality-check.yml) CI 및 [.coderabbit.yaml](../.coderabbit.yaml) AI 코드 리뷰가 정밀하게 작동하며, 중간 핫픽스·기능 병행 시 머지 충돌과 롤백 비용을 최소화할 수 있습니다.
> * **기존 Git 하네스 연계**: `npm run git:pr`([git-achievement.js](../scripts/git-achievement.js)) 기반 PR 생성·병합 흐름과도 자연스럽게 맞물립니다.

### 6-2. 예상 토큰 소모량 비교 (옵션 A 전체 기준)

| 진행 방식 | 총 입력 토큰 *(캐시 포함)* | 총 출력 토큰 *(코드+사고)* | 비고 |
|---|---:|---:|---|
| 한 세션 몰아치기 *(비추천)* | 450만 ~ 800만 | 35만 ~ 55만 | 후반부 컨텍스트 포화 및 속도 저하 |
| 5세션 분할 + 통째 재작성 | 180만 ~ 320만 | 30만 ~ 45만 | 대형 파일 전체 출력 비용 발생 |
| **5세션 분할 + `git mv` 최소 수정 *(확정)*** | **130만 ~ 230만** | **15만 ~ 25만** | **출력 토큰 50% 이상 절감 + 로직 변형 위험 차단** |

### 6-3. 실전 운용 및 토큰 절감 4대 원칙

1. **PR 병합 후 다음 Phase는 반드시 새 대화 세션으로 시작**: 매 세션 시작 시 `"docs/typescript-migration-plan.md의 Phase N 진행해줘"`로 요청(또는 `/compact` 활용)하여 이전 세션 컨텍스트 누적을 차단합니다.
2. **작업 중엔 `tsc`만, Phase 마감 시에만 `gate` 실행**: 개별 파일 수정 중에는 빠른 `npx tsc --noEmit`(~5초)만 확인하고, 해당 PR 마무리 시점에만 `npm run gate`(~90초)를 1회 실행합니다.
3. **`git mv` + `edit_file` 부분 수정 원칙**: 파일 전체 덮어쓰기를 금지하고 `git mv`로 확장자 변경 후 타입·Props 구간만 정밀 수정합니다. 특히 `WeeklyPlanScreen`, `StudentDetailScreen` 같은 대형 파일은 필요 시 **① `git mv` 커밋 → ② 타입 적용 커밋**으로 분리해 `git blame` 이력을 100% 보존합니다.
4. **표준 브랜치 시작 및 자동 완주 활용**: 매 회차 `main` 최신화 후 단기 브랜치를 분기하며, 퇴근 후 한 Phase를 끝까지 완주할 때는 필요 시 `/goal` 명령을 활용합니다.

```cmd
cmd /c "git checkout main && git pull && git checkout -b feat/ts-phase0-1-foundation"
```

---

## 7. 단계별 실행 로드맵 (옵션 A · 5개 PR 상세 내역)

```mermaid
flowchart LR
    P0["Phase 0<br/>tsconfig · src/types · audit"] --> P1["Phase 1<br/>utils · hooks · theme · context"]
    P1 --> P2["Phase 2<br/>Database · 4대 Services"]
    P2 --> P3["Phase 3<br/>공용/모달 14개 컴포넌트"]
    P3 --> P4["Phase 4<br/>8대 화면 · App.tsx"]
    P4 --> P5["Phase 5<br/>Jest 테스트 7개 · gate 검증"]
    P5 --> P6["Phase 6<br/>CI 워크플로 · ADR/문서 갱신"]
```

의존성 하단(리프 모듈)부터 상단(화면·진입점)으로 바텀업(Bottom-Up) 전환하여, 각 Phase 완료 시점마다 `npm run typecheck && npm test`가 항상 통과 상태를 유지하도록 합니다.

* **Phase 0: 타입 기반 및 하네스 정비**
  * `[MODIFY]` [tsconfig.json](../tsconfig.json): `strict: true`, `incremental: true`, `tsBuildInfoFile: ".expo/types/tsconfig.tsbuildinfo"`, `include` 명시.
  * `[NEW]` `src/types/models.ts`, `src/types/navigation.ts`, `src/types/theme.ts`, `src/types/index.ts`: `Student`, `StudentTerm`, `StudentStatus`, `ClassRecord`, `WeeklyPlanMap`, `BackupPayload`, `RootStackParamList`, `MainTabParamList`, `AppTheme`, `ThemePreset` 중앙 정의.
  * `[MODIFY]` [package.json](../package.json): `"typecheck": "tsc --noEmit"` 추가 및 `"gate"` 스크립트에 통합.
  * `[MODIFY]` [scripts/audit-project.js](../scripts/audit-project.js): `getAllFiles()`에서 `.js`, `.jsx`, `.ts`, `.tsx` 모두 스캔하도록 확장.
* **Phase 1: 유틸·훅·테마·컨텍스트 (7개, 682줄)**
  * `src/utils/{dateUtils,stringUtils,haptics}.ts`, `src/hooks/{useKeyboardHeight,useResponsiveLayout}.ts`, `src/theme.ts`, `src/context/ThemeContext.tsx`.
* **Phase 2: DB·서비스 코어 (5개, 3,041줄)**
  * `src/database/Database.ts`, `src/services/{GoogleDriveService,PrintService,DocxExportService,HwpxExportService}.ts`.
* **Phase 3: 공용·모달 컴포넌트 (14개, 3,235줄)**
  * `src/components/{ActionMenuItem,ConfirmModal,FloatingActionButton,SegmentedControl,Separator,StatusBadge,ToastProvider}.tsx`
  * `src/components/modals/{CallManageModal,RecordPrintModal,ScheduleEditModal,StudentPickerModal,StudentStatusModal,TimePickerModal,WeeklyExportModal}.tsx`
* **Phase 4: 8대 화면 + 루트 앱 (9개, 8,373줄)**
  * 소형 화면(`HelpScreen`, `StudentListScreen`, `SettingsScreen`, `CalendarScreen`, `ClassRecordScreen`, `HomeScreen`) → 대형 화면(`StudentDetailScreen`, `WeeklyPlanScreen`) → `App.tsx` 순서로 전환.
* **Phase 5: 테스트 스위트 전환 및 품질 게이트 검증**
  * `__tests__/*.test.js` 7개 파일을 `.test.ts`/`.test.tsx`로 전환하고 8개 스위트(43개 테스트) + `tsc --noEmit` + `eslint` + `audit` 전체 통과 확인.
* **Phase 6: CI 워크플로 및 문서/스킬 동기화**
  * [quality-check.yml](../.github/workflows/quality-check.yml), [android-release.yml](../.github/workflows/android-release.yml), [ios-release.yml](../.github/workflows/ios-release.yml)에 `npm run typecheck` 단계 추가.
  * [decisions.md](./decisions.md)(ADR-006 신설), [coding-standards.md](./coding-standards.md), [AGENTS.md](../AGENTS.md), [release-playbook.md](./release-playbook.md), `.agents/skills/`의 `.js` 파일명 참조(`HelpScreen.js` → `HelpScreen.tsx` 등) 및 [log/devlog.md](../log/devlog.md) 갱신.

---

## 8. 검증 계획 (Verification Plan)

### 자동화 검증 명령어 (각 Phase 및 최종 완료 시 실행)

```cmd
cmd /c "npm run typecheck"
cmd /c "npm run gate"
```

* **합격 기준**:
  * `tsc --noEmit`: 오류 0건
  * `eslint .`: 오류 0건, 경고 0건
  * `jest`: 8개 스위트, 43개 이상 테스트 100% 통과
  * `audit-project.js`: `.ts`/`.tsx` 정상 스캔 및 90점 이상 통과

### 수동/번들 검증

* `cmd /c "npx expo export --platform android"` 실행으로 Metro 번들러 및 Hermes 컴파일 에러 0건 확인.
* 핵심 기능(학생 등록/연쇄 삭제, 주간시간표 주차별 저장, 수업 일지 작성, HWPX/DOCX/인쇄 내보내기, 다크모드/테마 전환) 런타임 동작 이상 없음 확인.

---

## 9. 착수 전 결정 체크리스트

* [x] **전환 방식 선택**: **옵션 A (전면 Strict TS 전환, 42개 파일, AI 4.5~7.5시간)** 확정
  * [ ] ~~옵션 B: 단계적 Soft → Strict 전환~~
  * [ ] ~~옵션 C: 현행 ADR-001 유지 + 핵심 7개 파일 `// @ts-check`~~
  * [ ] ~~보류: 현행 순수 JS 유지~~
* [x] **브랜치 전략 선택**: **방식 2 (5개 Phase별 단기 PR 순차 병합)** 확정
* [x] **유지 파일 확인**: `index.js`, `scripts/*.js`, 설정 파일(`.js`)은 현행 JS 유지 확정
* [ ] **크로스플랫폼 연계**: `mydiary-desktop`도 추후 TS로 전환할지 여부 결정
