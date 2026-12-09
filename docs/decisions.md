# ⚖️ MyDiary 주요 기술 의사결정 기록 (Architecture Decision Records - ADR)

> **문서 목적**: MyDiary 프로젝트에서 내린 아키텍처 및 기술 스택 선정 이유, 대안 검토 결과 및 제약 조건을 기록한 단일 진실 공급원입니다. AI 에이전트가 기존 설계를 임의로 변경하지 않도록 방지합니다.  
> **최종 갱신일**: 2026-12-09  
> **총괄 관리자**: 성백진 (`Sung Baekjin` / `sbjwin4271@gmail.com`)

---

## ADR-001: 순수 JavaScript(React Native JSX) 유지 및 전면 TypeScript 전환 보류

* **일자**: 2026-09-15
* **상태**: `Superseded by ADR-006 (대체됨)`
* **맥락**: 최근 모바일 생태계에서 TypeScript 사용이 일반적이나, MyDiary는 고도로 안정화된 단일 개발자 프로젝트입니다.
* **결정**:
  * 프로젝트 전면을 `.ts`/`.tsx`로 전환하지 않고 순수 JavaScript(JSX)를 유지합니다.
  * 타입 검증과 IDE 보조는 `devDependencies`의 `@types/*` 및 JSDoc(`// @ts-check`)을 핵심 모듈에 부분 적용합니다.
* **이유**: 전면 마이그레이션 시 발생할 수 있는 대규모 diff, 컴파일 빌드 복잡성 증가, 런타임 갭 위험을 방지하고 최소 침습적 개발 생산성을 극대화하기 위함입니다.

---

## ADR-002: 로컬 퍼스트(Local-first) AsyncStorage 채택 및 클라우드 DB 배제

* **일자**: 2026-09-20
* **상태**: `Accepted (결정됨)`
* **맥락**: 교습소/과외 교사의 특성상 인터넷 연결이 원활하지 않은 교실 환경에서도 즉각적인 일지 조회가 필요하며, 학생들의 민감한 개인정보(이름, 연락처, 수강료 차수)가 포함됩니다.
* **결정**:
  * 외부 클라우드 DB(Firebase, Supabase 등)에 종속되지 않고 100% 모바일 로컬 샌드박스(`AsyncStorage`)에만 데이터를 보관합니다.
  * 백업은 오직 사용자의 명시적 요청 시 본인의 개인 Google Drive에 `mydiary_backup.json`으로만 내보냅니다.
* **이유**: 데이터 보안 및 프라이버시 100% 보장, 서버 유지비용 0원 달성, 오프라인 완전 독립 구동 보장.

---

## ADR-003: 클라이언트 기기 내부 HWPX (KS X 6101 OWPML) 직접 생성 파이프라인

* **일자**: 2026-10-05
* **상태**: `Accepted (결정됨)`
* **맥락**: 한국 공교육 및 복지 기관에서는 보고서 양식으로 한글(.hwpx / .hwp) 문서를 필수로 요구합니다.
* **결정**:
  * 외부 변환 서버를 거치지 않고, 모바일 앱 내부에서 `jszip` 라이브러리를 이용하여 국가 표준 KS X 6101 OWPML XML 마크업(`section0.xml`, `header.xml` 등)을 실시간으로 빌드하고 압축하여 `.hwpx` 파일로 생성합니다.
* **이유**: 민감한 학생 평가 데이터가 외부 변환 서버로 유출되는 것을 원천 방지하고, 네트워크가 없는 환경에서도 즉시 한글 문서를 출력·공유할 수 있습니다.

---

## ADR-004: 모바일과 데스크톱의 공통 비즈니스 로직 동기화 및 UI 렌더링 격리

* **일자**: 2026-10-18
* **상태**: `Accepted (결정됨)`
* **맥락**: 스마트폰 앱(`mydiary`)과 PC 데스크톱 앱(`mydiary-desktop`) 간의 기능 패리티 유지가 필요합니다.
* **결정**:
  * `Database.js`의 스키마 명칭, 주간시간표 독립 저장 알고리즘, HWPX XML 태그 규격은 양방향 1:1 동기화합니다.
  * 단, UI 프레임워크(React Native vs React DOM)와 파일 I/O(Expo Sharing vs Electron fs)는 각 플랫폼의 고유 영역으로 엄격히 격리합니다.

---

## ADR-005: iOS 무료 미서명 CI/CD (`macos-26` / Xcode 26) 및 선택적 Modular Headers 채택

* **일자**: 2026-12-06
* **상태**: `Accepted (결정됨)`
* **맥락**: Android APK 외에 iOS 기기 배포를 자동화하되 Apple Developer Program($99/년) 유료 인증서 없이 CI/CD 파이프라인을 안정적으로 운영해야 하며, Expo 57 + React Native 0.86 환경에서 `ExpoModulesJSI`(Swift 6.2), `GoogleSignIn`(`AppCheckCore`), `expo-modules-autolinking` 호환성 확보가 필요했습니다.
* **결정**:
  * **GitHub Actions 러너 `macos-26` 고정**: `expo-modules-jsi/apple/Package.swift`의 `swift-tools-version: 6.2` 요구사항을 충족하기 위해 Xcode 26 / Swift 6.2+ 환경인 `macos-26`을 사용합니다.
  * **선택적 Modular Headers만 허용**: 전역 `use_modular_headers!`는 React Native C++ Pod(`RCT-Folly`, `glog` 등)와 충돌 위험이 있으므로 금지하고, `ios/Podfile`의 `target 'mydiary'` 내부에 `pod 'GoogleUtilities', :modular_headers => true`와 `pod 'RecaptchaInterop', :modular_headers => true`만 명시합니다.
  * **무료 미서명 `.ipa` 패키징 표준**: `ios/Podfile` `post_install`에서 `com.apple.product-type.bundle` 리소스 번들 타겟의 `CODE_SIGNING_ALLOWED`를 `'NO'`로 설정하고, `xcodebuild archive` (`CODE_SIGNING_ALLOWED=NO`, `CODE_SIGNING_REQUIRED=NO`, `CODE_SIGN_IDENTITY=""`) 산출물을 `Payload/mydiary.app` 구조의 `-unsigned.ipa`로 패키징해 GitHub Releases 및 Workflow Artifact로 배포합니다.
  * **`cwd` 종속 `react-native.config.js` 패키지 금지**: `ios/` 디렉터리 안에서 실행되는 CocoaPods 자동 링크(`expo-modules-autolinking`)가 실패하지 않도록 현재 작업 디렉터리(`.`) 기준 `node_modules`를 가정하는 패키지(`@bam.tech/react-native-make` 등)를 도입하지 않습니다.
* **이유**: 유료 Apple 개발자 인증서나 수동 Mac 로컬 빌드 없이도 `main`/태그 푸시만으로 iOS 네이티브 빌드 검증 및 Sideloadly/AltStore/SideStore 설치용 `.ipa`를 무중단 자동 생성하고 회귀 오류를 영구 차단하기 위함입니다.

---

## ADR-006: 전면 TypeScript(`strict: true`) 전환 완료 및 제로 번들 오버헤드 원칙

* **일자**: 2026-12-09
* **상태**: `Accepted (결정됨)`
* **맥락**: React Native 0.86 / Expo 57 환경에서 AsyncStorage 스키마(`Student`, `ClassRecord`, `WeeklyPlan`), 네비게이션 파라미터 및 HWPX/DOCX 문서 생성 계약을 정적으로 보장하면서도 최종 APK/IPA 번들 용량 증가를 피할 필요가 있었습니다.
* **결정**:
  * 앱 런타임 및 테스트 42개 파일(`src/`, `App.tsx`, `__tests__/`)을 5개 단기 PR(`feat/ts-phase0-1-foundation` → `feat/ts-phase4b-final`)을 통해 `strict: true` TypeScript(`.ts`/`.tsx`)로 전면 전환합니다 (`tsconfig.json` `strict: true`, `incremental: true`).
  * `enum` 및 `namespace` 선언을 전면 금지하고 `type`, `interface`, `as const`만 사용하여 컴파일 시 타입이 100% 소거(Erased)되도록 강제하며, 최종 번들 크기 증가 `+0 B`를 유지합니다.
  * 엔트리포인트(`index.js`), 테스트 설정(`jest.setup.js`), 빌드/하네스 스크립트(`scripts/*.js`), 루트 설정 파일(`babel.config.js`, `eslint.config.js`, `metro.config.js` 등)은 JavaScript로 유지합니다.
* **이유**: 런타임 코드나 번들 크기 오버헤드 없이 컴파일 타임 정적 안전성(`npm run typecheck`)과 다중 에이전트 협업 일관성을 확보하기 위함입니다.
