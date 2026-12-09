# 🪵 MyDiary 모바일 개발 로그 및 세션 인계장 (DevLog)

> **문서 목적**: 다중 AI 모델(Claude, Cursor, Copilot, Gemini 등) 및 개발자 간의 원활한 협업과 세션 단절 방지를 위해 작업 반영 내역, 검증 수치, 미해결 과제를 기록하는 단일 진실 인계장입니다.  
> **규칙**: 작업을 완료하거나 세션을 종료하기 전, 반드시 본 문서의 상단에 최신 작업 엔트리를 간결하게 추가합니다.

---

## 2026-12-09: `v2.8.0` 공식 마이너 릴리즈 마일스톤 버전 동기화 및 태그 배포 (by Antigravity)

* **반영 내역 (What landed)**:
  * **5대 필수 파일 + Lockfile·가이드 버전 동기화 (`v2.7.1` → `v2.8.0`, 빌드 번호 `12` → `13`)**:
    * [package.json](../package.json), [package-lock.json](../package-lock.json): `"version": "2.8.0"`
    * [app.json](../app.json): `expo.version: "2.8.0"`, `android.versionCode: 13`, `ios.buildNumber: "13"`
    * [build.gradle](../android/app/build.gradle): `versionCode 13`, `versionName "2.8.0"`
    * [project.pbxproj](../ios/mydiary.xcodeproj/project.pbxproj): `CURRENT_PROJECT_VERSION = 13`, `MARKETING_VERSION = 2.8.0` (Debug/Release)
    * [README.md](../README.md), [user-guide.md](../docs/user-guide.md): `v2.8.0` 버전 배지·다운로드 파일명·TypeScript 전면 전환 마일스톤 요약 반영 (`npm run sync-version` 동기화 검증)
    * [HelpScreen.tsx](../src/screens/HelpScreen.tsx): `packageJson.version` 동적 연동 확인 완료
* **검증 결과**:
  * `npm run gate`: `typecheck` 0 errors, `eslint` 0 errors/warnings, `jest` 8 suites / 43 tests 통과, `audit-project.js` 100점 확인 후 `v2.8.0` 태그 푸시 배포 완료.
* **미해결 과제 (Still open / Next)**:
  * GitHub Actions(`android-release.yml`, `ios-release.yml`) `v2.8.0` 릴리즈 아티팩트 생성 확인.

---

## 2026-12-09: TypeScript 전면 전환 PR 5 (`feat/ts-phase4b-final`) 완료 — 42/42 (100.0%) 달성 (by Antigravity)

* **반영 내역 (What landed)**:
  * **하네스·도메인 타입·DB 시그니처 보강**:
    * [ts-migration-harness.js](../scripts/ts-migration-harness.js): `__tests__/Theme.test` 대상 확장자를 `.tsx`로 보정
    * [models.ts](../src/types/models.ts): `DefaultSchedule.id`, `ClassRecord.studentName`, `CallItem.name`/`content` 및 `Student` nullable 프로필 필드(`| null`) 반영
    * [Database.ts](../src/database/Database.ts): `normalizeStudent`의 부분 `ClassRecord` 배열 허용 및 `saveWeeklyPlan`의 `Partial<WeeklyPlan>` 입력 보정
  * **Phase 4b (대형 화면 2개 `git mv` 전환 및 엄격 타입 적용)**:
    * [StudentDetailScreen.tsx](../src/screens/StudentDetailScreen.tsx), [WeeklyPlanScreen.tsx](../src/screens/WeeklyPlanScreen.tsx)
  * **Phase 5 (Jest 테스트 7개 `git mv` 전환 및 엄격 타입 적용)**:
    * [Components.test.tsx](../__tests__/Components.test.tsx), [HelpScreen.test.tsx](../__tests__/HelpScreen.test.tsx), [Theme.test.tsx](../__tests__/Theme.test.tsx), [DatabaseTerms.test.ts](../__tests__/DatabaseTerms.test.ts), [HwpxExportService.test.ts](../__tests__/HwpxExportService.test.ts), [Utils.test.ts](../__tests__/Utils.test.ts), [WeeklyPlanIndependence.test.ts](../__tests__/WeeklyPlanIndependence.test.ts)
  * **Phase 6 (CI 워크플로우·ADR·문서 최종 동기화)**:
    * [.github/workflows/quality-check.yml](../.github/workflows/quality-check.yml), [android-release.yml](../.github/workflows/android-release.yml), [ios-release.yml](../.github/workflows/ios-release.yml)에 `npm run typecheck` 단계 추가
    * [decisions.md](../docs/decisions.md) (`ADR-001` 대체 및 `ADR-006` 추가), [coding-standards.md](../docs/coding-standards.md), [AGENTS.md](../AGENTS.md), [release-playbook.md](../docs/release-playbook.md) TypeScript(`strict: true`) 기준으로 동기화
* **검증 결과**:
  * `npm run ts:check -- pr5 --strict-files`: 통과 (중복 0건, 금지 문법 `enum`/`namespace` 0건, `tsc --noEmit` 0 errors)
  * `npm run ts:check -- all --strict-files`: 통과 (전체 42개 파일 0 errors)
  * `npm run ts:status`: **전체 진척도 `42 / 42 파일 (100.0%)` 완료**
  * `npm run gate`: 통과 (`typecheck` 0 errors + ESLint 0 errors / 0 warnings + Jest 8스위트/43테스트 통과 + 감사 100점)
* **미해결 과제 (Still open / Next)**:
  * PR 5(`feat/ts-phase4b-final` -> `main`) 커밋/푸시 및 PR 머지 대기 (TypeScript 단계적 전환 로드맵 5/5 완료).

---

## 2026-12-09: TypeScript 단계적 전환 PR 4 (`feat/ts-phase4a-screens`) 완료 (by Antigravity)

* **반영 내역 (What landed)**:
  * **네비게이션·도메인 타입 보강**:
    * [navigation.ts](../src/types/navigation.ts): `AppNavigationProp` 복합 네비게이션 타입 추가
    * [models.ts](../src/types/models.ts): `ClassRecord`·`DailyScheduleEntry`의 `null` 허용 필드(`class_time`, `course`, `content`) 반영
  * **Phase 4a (소·중형 6개 화면 + `App.tsx` `git mv` 전환 및 엄격 타입 적용)**:
    * [HelpScreen.tsx](../src/screens/HelpScreen.tsx), [StudentListScreen.tsx](../src/screens/StudentListScreen.tsx), [SettingsScreen.tsx](../src/screens/SettingsScreen.tsx), [CalendarScreen.tsx](../src/screens/CalendarScreen.tsx), [ClassRecordScreen.tsx](../src/screens/ClassRecordScreen.tsx), [HomeScreen.tsx](../src/screens/HomeScreen.tsx), [App.tsx](../App.tsx)
* **검증 결과**:
  * `npm run ts:check -- pr4 --strict-files`: 통과 (중복 0건, 금지 문법 0건, `tsc --noEmit` 0 errors)
  * `npm run ts:status`: PR 4 완료 (`33 / 42 파일`, 78.6%)
  * `npm run gate`: 통과 (`typecheck` 0 errors + ESLint 0건 + Jest 8스위트/43테스트 통과 + 감사 100점)
* **미해결 과제 (Still open / Next)**:
  * PR 4 머지 후 마지막 **PR 5 (`feat/ts-phase4b-final`)** 진행 (`StudentDetailScreen`, `WeeklyPlanScreen` + 테스트 7개 + CI·문서).

---

## 2026-12-09: TypeScript 단계적 전환 PR 3 (`feat/ts-phase3-components`) 완료 (by Antigravity)

* **반영 내역 (What landed)**:
  * **Phase 3 (공용 7개 + 모달 7개 컴포넌트 `git mv` 전환 및 엄격 타입 적용)**:
    * 공용 컴포넌트 (7개): [ActionMenuItem.tsx](../src/components/ActionMenuItem.tsx), [ConfirmModal.tsx](../src/components/ConfirmModal.tsx), [FloatingActionButton.tsx](../src/components/FloatingActionButton.tsx), [SegmentedControl.tsx](../src/components/SegmentedControl.tsx), [Separator.tsx](../src/components/Separator.tsx), [StatusBadge.tsx](../src/components/StatusBadge.tsx), [ToastProvider.tsx](../src/components/ToastProvider.tsx)
    * 모달 컴포넌트 (7개): [CallManageModal.tsx](../src/components/modals/CallManageModal.tsx), [RecordPrintModal.tsx](../src/components/modals/RecordPrintModal.tsx), [ScheduleEditModal.tsx](../src/components/modals/ScheduleEditModal.tsx), [StudentPickerModal.tsx](../src/components/modals/StudentPickerModal.tsx), [StudentStatusModal.tsx](../src/components/modals/StudentStatusModal.tsx), [TimePickerModal.tsx](../src/components/modals/TimePickerModal.tsx), [WeeklyExportModal.tsx](../src/components/modals/WeeklyExportModal.tsx)
* **검증 결과**:
  * `npm run ts:check -- pr3 --strict-files`: 통과 (중복 0건, 금지 문법 0건, `tsc --noEmit` 0 errors)
  * `npm run ts:status`: PR 3 완료 (`26 / 42 파일`, 61.9%)
  * `npm run gate`: 통과 (`typecheck` 0 errors + ESLint 0건 + Jest 8스위트/43테스트 통과 + 감사 100점, 14개 `.tsx` 컴포넌트 인식)
* **미해결 과제 (Still open / Next)**:
  * PR 3 머지 후 다음 세션에서 **PR 4 (`feat/ts-phase4a-screens`)** 진행 (소·중형 6개 화면 + `App.tsx`).

---

## 2026-12-09: TypeScript 단계적 전환 PR 2 (`feat/ts-phase2-core`) 완료 (by Antigravity)

* **반영 내역 (What landed)**:
  * **Phase 2 (Database + 4대 핵심 서비스 `git mv` 전환 및 엄격 타입 적용)**:
    * [models.ts](../src/types/models.ts): `Student` 인터페이스에 선택적 프로필 필드(`school_grade`, `resident_number`, `email`, `parent_name`, `notes`) 보강
    * [Database.ts](../src/database/Database.ts): `normalizeStudent`, 학생·일지·주간시간표 CRUD, 연쇄 삭제, 백업/복원 메서드 전수 타입 적용
    * [GoogleDriveService.ts](../src/services/GoogleDriveService.ts): Drive v3 검색/업로드 응답 및 Google Sign-In 호환 응답 타입 정의
    * [PrintService.ts](../src/services/PrintService.ts): 학생 카드/수업 일지/주간 보고서 HTML 생성 및 인쇄·공유 타입 적용
    * [DocxExportService.ts](../src/services/DocxExportService.ts): DOCX OpenXML 빌더 옵션 및 `getZipFolder` null-safe 헬퍼 적용
    * [HwpxExportService.ts](../src/services/HwpxExportService.ts): KS X 6101 OWPML 빌더 및 시간 슬롯 판별 유니온(`HwpxTimeSlot`) 타입 적용 (XML 규격 무변경)
* **검증 결과**:
  * `npm run ts:check -- pr2 --strict-files`: 통과 (중복 0건, 금지 문법 0건, `tsc --noEmit` 0 errors)
  * `npm run ts:status`: PR 2 완료 (`12 / 42 파일`, 28.6%)
  * `npm run gate`: 통과 (`typecheck` 0 errors + ESLint 0건 + Jest 8스위트/43테스트 통과 + 감사 100점)
* **미해결 과제 (Still open / Next)**:
  * PR 1/PR 2 머지 후 다음 세션에서 **PR 3 (`feat/ts-phase3-components`)** 진행 (공용 7개 + 모달 7개 컴포넌트).

---

## 2026-12-09: TypeScript 단계적 전환 PR 1 (`feat/ts-phase0-1-foundation`) 완료 (by Antigravity)

* **반영 내역 (What landed)**:
  * **Phase 0 (타입 기반 및 게이트 통합)**:
    * [tsconfig.json](../tsconfig.json): `"strict": true`, `"incremental": true`, `tsBuildInfoFile` 활성화
    * [package.json](../package.json): `gate` / `gate:quick` 스크립트에 `npm run typecheck` 선행 통합
    * 중앙 타입 정의 4종 신설 (`enum`/`namespace` 미사용): [models.ts](../src/types/models.ts), [navigation.ts](../src/types/navigation.ts), [theme.ts](../src/types/theme.ts), [index.ts](../src/types/index.ts)
  * **Phase 1 (기반 모듈 7개 `git mv` 전환 및 엄격 타입 적용)**:
    * 유틸 3종: [dateUtils.ts](../src/utils/dateUtils.ts), [stringUtils.ts](../src/utils/stringUtils.ts), [haptics.ts](../src/utils/haptics.ts)
    * 훅 2종: [useKeyboardHeight.ts](../src/hooks/useKeyboardHeight.ts), [useResponsiveLayout.ts](../src/hooks/useResponsiveLayout.ts)
    * 테마 & 컨텍스트 2종: [theme.ts](../src/theme.ts), [ThemeContext.tsx](../src/context/ThemeContext.tsx)
* **검증 결과**:
  * `npm run ts:check -- pr1 --strict-files`: 통과 (중복 0건, 금지 문법 0건, `tsc --noEmit` 0 errors)
  * `npm run ts:status`: PR 1 완료 (`7 / 42 파일`, 16.7%)
  * `npm run gate`: 통과 (`typecheck` 0 errors + ESLint 0건 + Jest 8스위트/43테스트 통과 + 감사 100점)
* **미해결 과제 (Still open / Next)**:
  * PR 1 머지 후 다음 세션에서 **PR 2 (`feat/ts-phase2-core`)** 진행 (`Database.ts` + 4대 핵심 서비스).

---

## 2026-12-06: v2.7.1 공식 패치 릴리즈 버전 동기화 및 Android·iOS 동시 태그 배포 (by Antigravity)

* **반영 내역 (What landed)**:
  * **버전 동기화 (`v2.7.1`, Android `versionCode: 12`, iOS `buildNumber: "12"`)**:
    * [package.json](../package.json) & [package-lock.json](../package-lock.json): `"version": "2.7.1"`
    * [app.json](../app.json): `"version": "2.7.1"`, `android.versionCode: 12`, `ios.buildNumber: "12"`
    * [android/app/build.gradle](../android/app/build.gradle): `versionCode 12`, `versionName "2.7.1"`
    * [ios/mydiary.xcodeproj/project.pbxproj](../ios/mydiary.xcodeproj/project.pbxproj): Debug/Release `MARKETING_VERSION = 2.7.1`, `CURRENT_PROJECT_VERSION = 12`
    * [README.md](../README.md) & [docs/user-guide.md](../docs/user-guide.md): `v2.7.1` 배지·타이틀 및 시각 사용 가이드/동시 CI/CD 내역 반영
    * [src/screens/HelpScreen.js](../src/screens/HelpScreen.js): `packageJson.version` 동적 연동(`v2.7.1`) 확인
  * **Git 태그 배포**: `v2.7.1` 태그 푸시로 `android-release.yml` + `ios-release.yml` 동시 자동 빌드·릴리즈 트리거.

---

## 2026-12-06: Android·iOS CI/CD 배포 트리거를 버전 태그(`v*.*.*`) 기반으로 통일 (by Antigravity)

* **반영 내역 (What landed)**:
  * **[.github/workflows/ios-release.yml](../.github/workflows/ios-release.yml)**: `on.push.branches: [main]` 트리거를 제거해 [android-release.yml](../.github/workflows/android-release.yml)과 동일하게 **버전 태그(`v*.*.*`) 푸시 및 수동 실행(`workflow_dispatch`)** 시에만 Android APK + iOS IPA가 1:1 쌍으로 동시 빌드·배포되도록 통일.
  * **문서 동기화**: [docs/release-playbook.md](../docs/release-playbook.md) 및 [.agents/skills/mydiary-build-release/SKILL.md](../.agents/skills/mydiary-build-release/SKILL.md)의 트리거 정책을 태그 기반 통일 규격으로 갱신.

---

## 2026-12-06: 도움말 시스템 6대 기능 화면 캡처 시각화 & 전체화면 확대 뷰어 구현 (by Antigravity)

* **반영 내역 (What landed)**:
  * **고화질 화면 캡처 자동 생성 파이프라인 ([scripts/generate-guide-screenshots.js](../scripts/generate-guide-screenshots.js))**:
    * Chrome/Edge 헤드리스(`--force-device-scale-factor=2`)로 `theme.js` 디자인 토큰·한글 UI·번호 콜아웃(`①②③④`)이 적용된 6종 화면 캡처([assets/guide/guide-1-home.png](../assets/guide/guide-1-home.png) ~ `guide-6-settings.png`, `880×1360` PNG) 자동 생성 및 육안 검수 완료.
  * **앱 내 도움말 화면 고도화 ([src/screens/HelpScreen.js](../src/screens/HelpScreen.js))**:
    * 상단 빠른 섹션 점프 칩 바, 6대 기능별 화면 캡처 프리뷰 카드, 캡처 번호와 1:1 매칭되는 단계별 설명(`steps`), 터치 시 전체화면 확대 뷰어 `Modal` 추가(하드코딩 색상 0건 및 다크 모드·태블릿 반응형 지원).
  * **문서 & 테스트 보강**:
    * GitHub/웹 열람용 시각 매뉴얼 [docs/user-guide.md](../docs/user-guide.md) 신설, [README.md](../README.md) 및 [docs/INDEX.md](../docs/INDEX.md) 링크 등록.
    * [__tests__/HelpScreen.test.js](../__tests__/HelpScreen.test.js) 신설(6장 캡처 렌더링 및 확대 모달 열기/닫기 검증).

---

## 2026-12-06: iOS 무료 미서명 CI/CD 빌드 성공 확인 및 4대 해법 하네스 내재화 (by Antigravity)

* **CI/CD 빌드 성공 확인**:
  * GitHub Actions `iOS Unsigned IPA Build & Publish` Run #5 (`3e3bfbb`, `macos-26`)가 최종 `success`로 완료되어 `MyDiary-v2.7.0-unsigned.ipa` 자동 생성·배포 검증 완료.
* **반영 내역 (하네스 내재화 4종)**:
  * **[.agents/skills/mydiary-build-release/SKILL.md](../.agents/skills/mydiary-build-release/SKILL.md)**: `## 6. iOS 무료 미서명 CI/CD 검증 해법 및 불변 규칙` 신설(4대 해법 표, `ios/` 기준 로컬 사전 검증 명령 2종, Sideloadly/AltStore/SideStore 설치 안내) 및 5대 파일 버전 표·100% 한국어 커밋 예시 동기화.
  * **[docs/release-playbook.md](../docs/release-playbook.md)**: `## 6. iOS CI/CD 검증 트러블슈팅 & 불변 규칙 (Expo 57 + RN 0.86)` 섹션 신설 및 한국어 커밋 가이드 동기화.
  * **[docs/decisions.md](../docs/decisions.md)**: `ADR-005`로 `macos-26` 고정, 전역 `use_modular_headers!` 금지, 무료 미서명 `.ipa` 패키징 표준, `cwd` 종속 패키지 금지 원칙 공식 기록.
  * **[scripts/audit-project.js](../scripts/audit-project.js)**: `[6/6] iOS CI/CD & Podfile 무결성 회귀 점검` 단계를 신설해 `npm run gate` 실행 시 `@bam.tech/react-native-make` 재유입, `GoogleUtilities`/`RecaptchaInterop` `:modular_headers => true`, 전역 `use_modular_headers!` 금지, 리소스 번들 `CODE_SIGNING_ALLOWED='NO'`, `macos-26` 러너 및 `CODE_SIGNING_ALLOWED=NO` 여부를 자동 검증.

---

## 2026-12-05: iOS CI 러너 `macos-26` 전환(Swift 6.2 지원) 및 빌드 오류 요약 추가 (by Antigravity)

* **원인 분석**:
  * `node_modules/expo-modules-jsi/apple/Package.swift`가 `swift-tools-version: 6.2`를 요구하므로 기존 `macos-15`(Xcode 16 / Swift 6.0~6.1) 러너에서 `Build ExpoModulesJSI xcframework` 단계가 `exit code 65`로 실패함.
* **반영 내역 (What landed)**:
  * **[.github/workflows/ios-release.yml](../.github/workflows/ios-release.yml)**: 러너를 `macos-26`(Xcode 26 / Swift 6.2+)으로 전환하고 `Verify Xcode & Swift Toolchain` 단계 및 `xcodebuild archive` 실패 시 핵심 `error:` 라인 80줄 자동 요약 출력 추가.
  * **[docs/release-playbook.md](../docs/release-playbook.md)**: iOS CI 러너 규격을 `macos-26`(Xcode 26 / Swift 6.2+) 기준으로 갱신.

---

## 2026-12-05: iOS Podfile `GoogleUtilities`·`RecaptchaInterop` 모듈 헤더 활성화 (by Antigravity)

* **원인 분석**:
  * `GoogleSignIn`의 하위 Swift Pod인 `AppCheckCore`가 정적 라이브러리 통합 시 `GoogleUtilities` 및 `RecaptchaInterop`의 모듈 맵(`modular_headers`)을 요구하여 `pod install` 마지막 검증 단계에서 실패함.
* **반영 내역 (What landed)**:
  * **[ios/Podfile](../ios/Podfile)**: 전역 `use_modular_headers!` 대신 React Native C++ Pod 충돌을 피하기 위해 `pod 'GoogleUtilities', :modular_headers => true` 및 `pod 'RecaptchaInterop', :modular_headers => true`를 선택적으로 활성화.

---

## 2026-12-05: iOS CocoaPods 자동 링크(`expo-modules-autolinking`) ENOENT 오류 해결 (by Antigravity)

* **원인 분석**:
  * `devDependencies`에 포함된 미사용 패키지 `@bam.tech/react-native-make/react-native.config.js`가 현재 작업 디렉터리(`'.'`) 기준 `node_modules/@bam.tech/react-native-make`를 `lstatSync`로 조회해, `ios/` 디렉터리에서 `pod install` 실행 시 `ios/node_modules/...` `ENOENT` 예외가 발생하며 `expo-modules-autolinking react-native-config`가 종료 코드 1(빈 JSON 출력)로 실패함.
* **반영 내역 (What landed)**:
  * **[package.json](../package.json) & [package-lock.json](../package-lock.json)**: 프로젝트 어디에서도 참조하지 않는 미사용 `devDependencies` 패키지 `@bam.tech/react-native-make`를 `npm uninstall`로 완전 제거하고 임시 `expo.autolinking.exclude` 설정을 정리하여, 모든 OS/CI 환경에서 오류 원인을 물리적으로 영구 차단.

---

## 2026-12-05: iOS 무료 미서명 IPA 전용 CI/CD 최적화 및 설치 가이드 반영 (by Antigravity)

* **반영 내역 (What landed)**:
  * **[.github/workflows/ios-release.yml](../.github/workflows/ios-release.yml) 무료 미서명 전용 최적화**:
    * `main` 브랜치 push, 버전 태그(`v*.*.*`) push, 수동 실행(`workflow_dispatch`)을 지원하고 유료 인증서/Keychain/TestFlight 분기를 제거하여 간결한 **무료 미서명 `.ipa` 전용 파이프라인**으로 재구성.
    * `ios/.xcode.env.local`에 `NODE_BINARY`를 명시하고 `xcodebuild archive`에 `-sdk iphoneos`, `ONLY_ACTIVE_ARCH=NO`, `DEVELOPMENT_TEAM=""`, `PROVISIONING_PROFILE_SPECIFIER=""`, `CODE_SIGNING_ALLOWED=NO`, `CODE_SIGNING_REQUIRED=NO`, `CODE_SIGN_IDENTITY=""`, `AD_HOC_CODE_SIGNING_ALLOWED=NO`를 적용.
    * `main` push 또는 수동 실행 시 원격에 해당 버전 태그(`v2.7.0`)가 이미 존재하면 기존 GitHub Release에 `MyDiary-v2.7.0-unsigned.ipa`를 자동 첨부하도록 구성.
  * **[ios/Podfile](../ios/Podfile) 리소스 번들 서명 충돌 방지**:
    * `post_install`에 `com.apple.product-type.bundle` 타겟의 `CODE_SIGNING_ALLOWED = 'NO'` 설정을 추가하여 Xcode 14~16 무료 미서명 아카이브 실패 방지.
  * **문서 보강**: [README.md](../README.md) 및 [docs/release-playbook.md](../docs/release-playbook.md)에 Sideloadly / AltStore / SideStore를 통한 무료 미서명 `.ipa` 설치 가이드 추가.

* **검증 수치 (Numbers)**:
  * 올인원 품질 게이트 (`cmd /c npm run gate`): 100% 통과 (ESLint 0 errors/0 warnings, Jest 7개 스위트 41개 테스트 통과, 정밀 감사 100점/100점, 하드코딩 색상 0건)

* **미해결 과제 (Still open)**:
  * [docs/gaps.md](file:///d:/development/mydiary/docs/gaps.md)의 `[G1]`, `[G2]`, `[G4]`, `[G5]` 과제 대기 중.

---

## 2026-12-05: iOS 자동 빌드·배포 CI/CD 워크플로우 구축 및 Xcode 프로젝트 설정 동기화 (by Antigravity)

* **반영 내역 (What landed)**:
  * **[.github/workflows/ios-release.yml](../.github/workflows/ios-release.yml) 신설 (`macos-15` 러너)**:
    * 태그 푸시(`v*.*.*`) 및 수동 실행(`workflow_dispatch`) 지원, 품질 게이트(`npm run lint`, `npm test`) 및 `bundle exec pod install` 선행 검증.
    * `IOS_CERTIFICATE_BASE64`, `IOS_CERTIFICATE_PASSWORD`, `IOS_PROVISIONING_PROFILE_BASE64`, `IOS_TEAM_ID` 유무에 따라 **정식 서명 `.ipa`(및 `APP_STORE_CONNECT_*` 등록 시 TestFlight 자동 업로드)** 또는 **미서명 `.ipa` (`MyDiary-vX.Y.Z-unsigned.ipa`)** 로 자동 분기하고 GitHub Releases/Workflow Artifact에 배포.
  * **iOS 번들 ID & 버전 동기화**:
    * [app.json](../app.json): `expo.ios.bundleIdentifier: "com.sbjwin.mydiary"`, `buildNumber: "11"` 추가.
    * [ios/mydiary.xcodeproj/project.pbxproj](../ios/mydiary.xcodeproj/project.pbxproj): Debug/Release 모두 `PRODUCT_BUNDLE_IDENTIFIER = com.sbjwin.mydiary`, `MARKETING_VERSION = 2.7.0`, `CURRENT_PROJECT_VERSION = 11` 동기화.
  * **문서 갱신**: [docs/release-playbook.md](../docs/release-playbook.md) 및 [mydiary-build-release/SKILL.md](../.agents/skills/mydiary-build-release/SKILL.md)에 iOS CI/CD 절차 및 Secrets 규격 추가.

* **검증 수치 (Numbers)**:
  * 올인원 품질 게이트 (`cmd /c npm run gate`): 100% 통과 (ESLint 0건, Jest 7스위트 41테스트 통과, 정밀 감사 100점/100점)

* **미해결 과제 (Still open)**:
  * 정식 서명 IPA 및 TestFlight 자동 업로드를 활성화하려면 Apple Developer Program 가입 후 GitHub Repository Secrets(`IOS_CERTIFICATE_BASE64` 등) 등록 필요(미등록 시 미서명 IPA 자동 생성 모드로 동작).

---

## 2026-12-05: v2.7.0 공식 마이너 릴리즈 마일스톤 버전 5개 파일 동기화 및 태그 배포 (by Antigravity)

* **반영 내역 (What landed)**:
  * **5개 파일 버전 동기화 완료 (`v2.7.0`, Android `versionCode: 11`)**:
    * [package.json](../package.json) & [package-lock.json](../package-lock.json): `"version": "2.7.0"`
    * [app.json](../app.json): `version: "2.7.0"`, `versionCode: 11`
    * [android/app/build.gradle](../android/app/build.gradle): `versionName "2.7.0"`, `versionCode 11`
    * [README.md](../README.md): 상단 타이틀, 릴리즈 배지 및 `v2.7.0` 주요 기능 요약(5프리셋 × 다크 모드 & 토큰 100% 정화, UI 중복·모호성 해소 & 비차단 토스트, `expo-haptics` 촉각 피드백, 태블릿 2열 반응형 `[G3]`) 반영
    * [src/screens/HelpScreen.js](../src/screens/HelpScreen.js): `packageJson.version` 동적 연동(`v2.7.0`) 확인 및 태블릿 대화면 반응형 FAQ 보강
  * **Git 태그 및 GitHub Actions CI/CD 트리거**:
    * `v2.7.0` 태그 생성 및 푸시를 통해 `android-release.yml` 자동 릴리즈 빌드 연동.

* **검증 수치 (Numbers)**:
  * 올인원 품질 게이트 (`cmd /c npm run gate`): 100% 통과
  * ESLint 무결성: 에러 0건, 경고 0건
  * Jest 단위 테스트: 7개 스위트, 41개 테스트 전체 통과 (100% PASS)
  * 정기 프로젝트 건전성 정밀 감사: **100점 / 100점** (하드코딩 색상 0건)

* **미해결 과제 (Still open)**:
  * [docs/gaps.md](file:///d:/development/mydiary/docs/gaps.md)의 `[G1]` HWPX 복수 표 서식 레이아웃 프리셋 다변화, `[G2]` 대규모 일지 가상화, `[G4]` 백업 SHA-256 체크섬, `[G5]` 수업 알림 로컬 푸시 작업 대기 중.

---

## 2026-12-05: 2026 모바일 UI/UX 정밀 점검 보고서 보관 및 Phase 1~3 UI 고도화 완료 (by Antigravity)

* **반영 내역 (What landed)**:
  * **정밀 점검 보고서 보관**: [docs/ui-audit-2026-12-05.md](../docs/ui-audit-2026-12-05.md) 신규 작성 및 [docs/INDEX.md](../docs/INDEX.md) 인덱스 등록.
  * **Phase 1 (UI 중복·모호성 해소 및 SafeArea/접근성 기초, 커밋 `ae8fe70`)**:
    * [App.js](../App.js) `SafeAreaProvider` 최상단 래핑 및 중복 `WeeklyPlan` 스택 제거, 5개 화면 `react-native-safe-area-context` 통일.
    * 신규 공용 모듈 [useKeyboardHeight.js](../src/hooks/useKeyboardHeight.js), [SegmentedControl.js](../src/components/SegmentedControl.js), [StudentPickerModal.js](../src/components/modals/StudentPickerModal.js) 추출.
    * [StatusBadge.js](../src/components/StatusBadge.js)(`'휴원'` → `'휴회'` 통일) 및 [ActionMenuItem.js](../src/components/ActionMenuItem.js)(`iconFamily` 확장) 전면 적용.
    * `HomeScreen` Hero 카드 + 2단 Bento + 실행형 빠른 작업 개편, `WeeklyPlanScreen` `(이번 주)` 조건부 배지 수정 및 상단 컨트롤 압축, `CalendarScreen` 중복 헤더 덮어쓰기 제거, `StudentDetail`/`ClassRecord` 중복 인쇄 버튼 단일화, `StudentList` `more-vertical` 어포던스 통일.
  * **Phase 2 (2026 디자인 토큰 정화, 다크 모드 & 비차단 토스트, 커밋 `eeaaa2c`)**:
    * [theme.js](../src/theme.js) 5개 프리셋 × 라이트/다크 시맨틱 토큰 구축, [ThemeContext.js](../src/context/ThemeContext.js) `colorMode` (`system` | `light` | `dark`) 영속화, [app.json](../app.json) `"userInterfaceStyle": "automatic"`.
    * [ToastProvider.js](../src/components/ToastProvider.js) 비차단 하단 Toast/Snackbar 도입 및 주요 확인/삭제 [ConfirmModal.js](../src/components/ConfirmModal.js) 일원화.
    * 전 화면/컴포넌트 하드코딩 HEX **294건 → 0건** 정화, `TextInput` `placeholderTextColor` WCAG 대비(`theme.colors.placeholder`) 통일, UI 이모지 → `Feather` 벡터 아이콘 통일, [docs/ui-design.md](../docs/ui-design.md) 갱신.
  * **Phase 3 (`expo-haptics` 촉각 피드백 & 태블릿 대화면 반응형 `[G3]` 완료)**:
    * `expo-haptics` 설치 및 [src/utils/haptics.js](../src/utils/haptics.js) 안전 래퍼 구축(`SegmentedControl`, `FloatingActionButton`, `ConfirmModal`, `ToastProvider`, `SettingsScreen`, `CalendarScreen` 연동).
    * [src/hooks/useResponsiveLayout.js](../src/hooks/useResponsiveLayout.js) 도입 및 [app.json](../app.json) `"orientation": "default"`, `HomeScreen`/`StudentListScreen`/`ClassRecordScreen`/`WeeklyPlanScreen` 태블릿 2열·가변 열 레이아웃 적용 ([docs/gaps.md](../docs/gaps.md) `[G3]` `Done` 전환).

* **검증 수치 (Numbers)**:
  * 올인원 품질 게이트 (`cmd /c npm run gate`): 100% 통과
  * ESLint 무결성: 에러 0건, 경고 0건
  * Jest 단위 테스트: 7개 스위트 전체 통과 (`Theme.test.js` 신규 포함, 41개 테스트 100% PASS)
  * 정기 프로젝트 건전성 정밀 감사: **100점 / 100점** (하드코딩 색상 **0건**)

* **미해결 과제 (Still open)**:
  * [docs/gaps.md](file:///d:/development/mydiary/docs/gaps.md)의 `[G1]` HWPX 복수 표 서식 레이아웃 프리셋 다변화, `[G2]` 대규모 일지 가상화, `[G4]` 백업 SHA-256 체크섬, `[G5]` 수업 알림 로컬 푸시 작업 대기 중.

---

## 2026-11-13: v2.6.0 공식 마이너 릴리즈 마일스톤 버전 5개 파일 동기화 (by Antigravity)

* **반영 내역 (What landed)**:
  * **5개 파일 버전 동기화 완료 (`v2.6.0`, Android `versionCode: 10`)**:
    * [package.json](../package.json): `"version": "2.6.0"`
    * [app.json](../app.json): `version: "2.6.0"`, `versionCode: 10`
    * [android/app/build.gradle](../android/app/build.gradle): `versionName "2.6.0"`, `versionCode 10`
    * [README.md](../README.md): 상단 타이틀, 릴리즈 배지 및 `v2.6.0` 주요 기능 요약(동적 테마 반응성 복구, 주간시간표·학생상세 UX 강화, 공통 모달 2종 분리 및 시간 피커 통합) 반영
    * [src/screens/HelpScreen.js](../src/screens/HelpScreen.js): `packageJson.version` 동적 연동 확인, 주간시간표 오늘 요일 자동 선택·강조 팁 및 미저장 이탈 방지 FAQ 보강

* **검증 수치 (Numbers)**:
  * 올인원 품질 게이트 (`cmd /c npm run gate`): 100% 통과
  * ESLint 무결성: 에러 0건, 경고 0건
  * Jest 단위 테스트: 6개 스위트, 33개 테스트 전체 통과 (100% PASS)
  * 정기 프로젝트 건전성 정밀 감사: **100점 / 100점** 달성

* **미해결 과제 (Still open)**:
  * [docs/gaps.md](file:///d:/development/mydiary/docs/gaps.md)의 `[G1]` HWPX 복수 표 서식 레이아웃 프리셋(표준형, 서술형, 결재란 포함형) 다변화 작업 대기 중.
  * `v2.6.0` Git 커밋, 태그 생성 및 푸시(CI/CD 릴리즈 빌드 트리거) 대기 중.

---

## 2026-11-13: 전체 UI/UX 5단계 순차 개선 (동적 테마 반응성, 시간 피커 통합, 주간시간표·학생상세 UX, 공통 모달 2종 분리) (by Antigravity)

* **반영 내역 (What landed)**:
  * **Phase 1 (동적 테마 전환 반응성 복구)**:
    * 8개 화면([HomeScreen.js](../src/screens/HomeScreen.js), [WeeklyPlanScreen.js](../src/screens/WeeklyPlanScreen.js), [CalendarScreen.js](../src/screens/CalendarScreen.js), [StudentListScreen.js](../src/screens/StudentListScreen.js), [SettingsScreen.js](../src/screens/SettingsScreen.js), [StudentDetailScreen.js](../src/screens/StudentDetailScreen.js), [ClassRecordScreen.js](../src/screens/ClassRecordScreen.js), [HelpScreen.js](../src/screens/HelpScreen.js)) 및 공용 컴포넌트([Separator.js](../src/components/Separator.js), [ConfirmModal.js](../src/components/ConfirmModal.js))의 정적 `StyleSheet.create`를 `useMemo(() => createStyles(theme), [theme])` 구조로 전환하여 설정 화면 프리셋 전환 시 즉시 반영되도록 개선.
  * **Phase 2 (시간 피커 통합 및 오전 12시 버그 수정)**:
    * [ClassRecordScreen.js](../src/screens/ClassRecordScreen.js)의 중복 인라인 시간 피커(~180줄)를 제거하고 공용 [TimePickerModal.js](../src/components/modals/TimePickerModal.js)로 통합.
  * **Phase 3 (주간시간표 모바일 UX 강화)**:
    * [WeeklyPlanScreen.js](../src/screens/WeeklyPlanScreen.js)의 타임라인 `selectedDayOffset` 초기값을 오늘 요일(월=0~일=6)로 자동 포커스하고, 표 헤더 및 타임라인 요일 탭에 오늘 날짜 강조(`dayHeaderCellToday`, `dayTabPillToday`) 적용.
    * 주간 표 열 너비(`68 -> 76`, `tableInner.minWidth: 500`) 및 셀 폰트(`cellItemTitle: 10.5`, `cellItemSubject: 9.5`, `cellItemNote: 9`) 확대.
    * `handleMakeCall`이 다중 연락처 매칭 시 `Alert.alert('통화할 번호 선택', ...)` 선택창을 표시하도록 개선.
  * **Phase 4 (학생 상세 입력 안정성 및 오프라인 배너)**:
    * [StudentDetailScreen.js](../src/screens/StudentDetailScreen.js)에 `beforeRemove` + `ConfirmModal` 기반 미저장 변경사항 이탈 방지 가드 추가(저장/삭제 완료 및 휴회/재수강 즉시 저장 시 정상 이탈 허용).
    * 외부 URL `ImageBackground` 배너를 오프라인 테마 반응형 배너 카드(`styles.bannerCard`)로 교체하고, 신규 등록 모드에서도 초기 수강 상태(`active`/`paused`) 전환 지원.
  * **Phase 5 (공통 모달 분리 및 단위 테스트)**:
    * [RecordPrintModal.js](../src/components/modals/RecordPrintModal.js) 신규 분리 후 [StudentListScreen.js](../src/screens/StudentListScreen.js), [ClassRecordScreen.js](../src/screens/ClassRecordScreen.js), [StudentDetailScreen.js](../src/screens/StudentDetailScreen.js) 연동.
    * [ScheduleEditModal.js](../src/components/modals/ScheduleEditModal.js) 신규 분리(이름·학교·전화번호 확장 검색 포함) 후 [WeeklyPlanScreen.js](../src/screens/WeeklyPlanScreen.js) 경량화(2,765줄 -> 2,097줄).
    * [__tests__/Components.test.js](../__tests__/Components.test.js)에 `RecordPrintModal`, `ScheduleEditModal` 렌더링 단위 테스트 2건 추가.

* **검증 수치 (Numbers)**:
  * 올인원 품질 게이트 (`cmd /c npm run gate`): 100% 통과
  * ESLint 무결성: 에러 0건, 경고 0건
  * Jest 단위 테스트: 6개 스위트, 33개 테스트 전체 통과 (100% PASS)
  * 정기 프로젝트 건전성 정밀 감사: **100점 / 100점** 달성 (초거대 위험 파일 0건, 공통 컴포넌트 11개)

* **미해결 과제 (Still open)**:
  * [docs/gaps.md](file:///d:/development/mydiary/docs/gaps.md)의 `[G1]` HWPX 복수 표 서식 레이아웃 프리셋(표준형, 서술형, 결재란 포함형) 다변화 작업 대기 중.
  * [StudentDetailScreen.js](../src/screens/StudentDetailScreen.js)(1,587줄) 및 [WeeklyPlanScreen.js](../src/screens/WeeklyPlanScreen.js)(2,097줄) 추가 세부 섹션 분리 선택 사항.

---

## 2026-11-02: v2.5.0 공식 마이너 릴리즈 마일스톤 버전 5개 파일 동기화 및 릴리즈 태깅 (by Antigravity)

* **반영 내역 (What landed)**:
  * **5개 파일 버전 동기화 완료 (`v2.5.0`, Android `versionCode: 9`)**:
    * [package.json](../package.json): `"version": "2.5.0"`
    * [app.json](../app.json): `version: "2.5.0"`, `versionCode: 9`
    * [android/app/build.gradle](../android/app/build.gradle): `versionName "2.5.0"`, `versionCode 9`
    * [README.md](../README.md): 상단 헤더, 릴리즈 배지 및 v2.5.0 주요 기능 요약 섹션 반영
    * [src/screens/HelpScreen.js](../src/screens/HelpScreen.js): 버전 동적 바인딩 확인, 주간시간표 팁 보강 및 시간/날짜 피커 관련 신규 FAQ 추가
  * **릴리즈 주요 핵심 변경사항**:
    * 신규 공통 모달 [TimePickerModal.js](../src/components/modals/TimePickerModal.js) 분리 구축 및 GUI 시간 피커 전면 도입
    * 학생 상세 입회일 및 학생 상태 관리 모달 휴회/재수강 일자 인라인 달력(`Calendar`) 피커 적용
    * 주간시간표 전체 표 뷰의 동일 시간대 다중 학생 개별 터치 인터랙션 지원
    * 하단 탭바 자동 숨김(`tabBarHideOnKeyboard`) 및 5개 핵심 모달/화면 키보드 가림 완전 해결
    * [mydiary-build-release/SKILL.md](../.agents/skills/mydiary-build-release/SKILL.md) 릴리즈 빌드 및 서명 검증 공식 스킬 가이드 구축
  * **Git 태그 및 GitHub Actions CI/CD 트리거**:
    * `v2.5.0` 태그 생성 및 푸시를 통해 `android-release.yml` 자동 릴리즈 빌드 연동.

* **검증 수치 (Numbers)**:
  * 올인원 품질 게이트 (`npm run gate`): 100% 통과
  * ESLint 무결성: 에러 0건, 경고 0건
  * Jest 단위 테스트: 6개 스위트, 31개 테스트 전체 통과 (100% PASS)
  * 정기 프로젝트 건전성 정밀 감사: 96점 / 100점 달성

* **미해결 과제 (Still open)**:
  * [docs/gaps.md](file:///d:/development/mydiary/docs/gaps.md)의 `[G1]` HWPX 복수 표 서식 레이아웃 프리셋(표준형, 서술형, 결재란 포함형) 다변화 작업 대기 중.

---

## 2026-11-01: 전체 화면/모달 키보드 가림 방지 및 날짜·시간 피커 / 주간표 다중 학생 터치 UX 개선 (by Antigravity)

* **반영 내역 (What landed)**:
  * **공통 시간 선택 모달([src/components/modals/TimePickerModal.js](../src/components/modals/TimePickerModal.js)) 분리 신설**:
    * 주간 시간표에 내장되어 있던 시작 시간 GUI 선택 팝업(빠른 프리셋, 오전/오후 탭, 시/분 그리드)을 재사용 가능한 공통 모달로 모듈화하여 [WeeklyPlanScreen.js](file:///d:/development/mydiary/src/screens/WeeklyPlanScreen.js) 라인 수를 3,089줄에서 2,760줄로 329줄 감축.
  * **1번 과제 — 키보드 가림 현상 5곳 및 하단 탭바 자동 숨김 완비**:
    * [App.js](file:///d:/development/mydiary/App.js): 하단 탭 네비게이터에 `tabBarHideOnKeyboard: true`를 적용하여 키보드 노출 시 하단 탭바가 입력 영역을 침범하지 않도록 개선.
    * [src/screens/WeeklyPlanScreen.js](file:///d:/development/mydiary/src/screens/WeeklyPlanScreen.js): 하단 부가 업무(금주 주요사항, 전주 결석, 특이사항) 멀티라인 입력창 및 수업 추가/편집 모달의 하단 입력창(주소, 연락처, 변동 메모) 포커스 시 키보드 높이 연동 패딩 및 자동 스크롤(`scrollToEnd`) 적용.
    * [src/screens/StudentDetailScreen.js](file:///d:/development/mydiary/src/screens/StudentDetailScreen.js): 키보드 노출 시 하단 고정 저장 바(`bottomFixedBar`)를 자동 숨김 처리하여 가용 화면을 확보하고, 정규 수업 과목 및 기타 사항(`notesInput`) 포커스 시 자동 스크롤 연동.
    * [src/screens/CalendarScreen.js](file:///d:/development/mydiary/src/screens/CalendarScreen.js): 학생 선택 검색 모달에서 키보드 노출 시 모달을 화면 상단으로 배치하고 키보드 위쪽까지 가용 높이를 동적 계산하도록 개선.
    * [src/components/modals/CallManageModal.js](file:///d:/development/mydiary/src/components/modals/CallManageModal.js) & [src/components/modals/StudentStatusModal.js](file:///d:/development/mydiary/src/components/modals/StudentStatusModal.js): 중앙 정렬 다이얼로그가 안드로이드 키보드에 가려지지 않도록 키보드 노출 시 상단 배치 전환.
  * **2번 과제 — 날짜/시간 GUI 피커 일원화 및 주간 전체 표 다중 학생 터치 개선**:
    * [src/screens/StudentDetailScreen.js](file:///d:/development/mydiary/src/screens/StudentDetailScreen.js): 수동 타이핑하던 '최초 수강 시작일(입회일)'에 인라인 달력(`Calendar`) 피커를 적용하고, '정규 수업 일정 시작 시간'에 공통 [`TimePickerModal`](../src/components/modals/TimePickerModal.js)을 연동하여 오타 원천 방지.
    * [src/components/modals/StudentStatusModal.js](file:///d:/development/mydiary/src/components/modals/StudentStatusModal.js): 휴회 종료일 및 재수강 시작일 입력란을 인라인 달력(`Calendar`) 피커로 전환.
    * [src/screens/WeeklyPlanScreen.js](file:///d:/development/mydiary/src/screens/WeeklyPlanScreen.js): 주간 전체 표(Table 뷰)의 동일 시간대 셀에 2명 이상 학생이 배정된 경우 각 학생 카드(`cellItemBox`)를 개별 터치하여 해당 학생의 일정을 바로 편집할 수 있도록 분리하고, 셀 빈 영역 터치 시 새 수업 추가 모달이 열리도록 개선.
  * **단위 테스트 추가**:
    * [__tests__/Components.test.js](file:///d:/development/mydiary/__tests__/Components.test.js): [`TimePickerModal`](../src/components/modals/TimePickerModal.js) 렌더링 검증 테스트 추가 (총 31개 테스트).

* **검증 수치 (Numbers)**:
  * 올인원 품질 게이트 (`npm run gate`): 100% 통과
  * ESLint 무결성: 에러 0건, 경고 0건
  * Jest 단위 테스트: 6개 스위트, 31개 테스트 전체 통과 (100% PASS)
  * 정기 프로젝트 건전성 정밀 감사: 96점 / 100점 달성

* **미해결 과제 (Still open)**:
  * [docs/gaps.md](file:///d:/development/mydiary/docs/gaps.md)의 `[G1]` HWPX 복수 표 서식 레이아웃 프리셋(표준형, 서술형, 결재란 포함형) 다변화 작업 대기 중.

---

## 2026-10-27: Antigravity 결정론적 라이프사이클 훅(hooks.json) 구축 및 토큰 소모 최적화 (by Antigravity)

* **반영 내역 (What landed)**:
  * **[.agents/hooks.json](file:///d:/development/mydiary/.agents/hooks.json) 및 [.agents/scripts/pre-tool-guard.js](file:///d:/development/mydiary/.agents/scripts/pre-tool-guard.js) 구축**:
    * Antigravity `PreToolUse` 수명주기 훅을 통해 AI 에이전트의 도구 실행을 로컬 스크립트로 사전에 가로채 검증 및 보정하는 결정론적(Deterministic) 강제 아키텍처 도입.
    * **Windows 터미널 자동 보정 (`overwrite`)**: `run_command` 실행 시 `cmd /c ` 접두사가 누락되어 있어도 훅이 런타임에서 자동으로 `cmd /c `를 보정하여 무결점 실행 보장.
    * **Git 커밋 메시지 100% 한국어 강제 (`deny`)**: `git commit` 및 업적 스크립트 실행 시 메시지에 한국어(`[ㄱ-ㅎㅏ-ㅣ가-힣]`)가 없으면 시스템 레벨에서 실행을 물리적으로 즉시 차단.
    * **고위험 파괴적 명령어 사전 차단 (`deny`)**: `git reset --hard`, `git clean -f`, 주요 디렉토리 강제 삭제 등 실수로 인한 데이터 유실을 유발하는 명령어를 원천 차단.
  * **[scripts/git-achievement.js](file:///d:/development/mydiary/scripts/git-achievement.js) 2중 방어벽 구축**:
    * 업적 달성 스크립트 내부에서도 커밋 메시지의 한국어 포함 여부를 직접 검사하여 비한국어 커밋을 차단.
  * **[.agents/AGENTS.md](file:///d:/development/mydiary/.agents/AGENTS.md) 헌장 갱신**:
    * 결정론적 훅 가드레일 항목을 추가하고, 에이전트가 기계적 제약에 토큰을 낭비하지 않고 비즈니스 로직과 데이터 무결성에 집중할 수 있도록 역할 분담 명시.
  * **단위 테스트 및 게이트 검증 완료**:
    * 4가지 시나리오(cmd/c 보정, 영문 차단, 한글 통과, 위험 명령어 차단) 단위 테스트 100% 통과 확인.
    * `npm run gate` 올인원 품질 게이트(ESLint 0건 + Jest 30개 + 프로젝트 감사 96점) 100% 통과.

* **검증 수치 (Numbers)**:
  * 올인원 품질 게이트 (`npm run gate`): 100% 통과
  * ESLint 무결성: 에러 0건, 경고 0건
  * Jest 단위 테스트: 6개 스위트, 30개 테스트 전체 통과 (100% PASS)
  * 정기 프로젝트 건전성 정밀 감사: 96점 / 100점 달성

* **미해결 과제 (Still open)**:
  * [docs/gaps.md](file:///d:/development/mydiary/docs/gaps.md)의 `[G1]` HWPX 복수 표 서식 레이아웃 프리셋(표준형, 서술형, 결재란 포함형) 다변화 작업 대기 중.

---

## 2026-10-27: 공통 UI 컴포넌트화(src/components/) 및 화면 간 중복 스타일/데드 코드 전면 정리 (by Antigravity)

* **반영 내역 (What landed)**:
  * **신규 재사용 공통 컴포넌트 3종 구축**:
    * [src/components/ActionMenuItem.js](file:///d:/development/mydiary/src/components/ActionMenuItem.js): 바텀시트 및 모달에서 쓰이는 리스트 아이템 UI(아이콘 뱃지, 타이틀, 설명, chevron) 통합.
    * [src/components/StatusBadge.js](file:///d:/development/mydiary/src/components/StatusBadge.js): 수업 상태(예정/완료) 및 학생 재원 상태(재원/휴원)를 일관되게 표현하는 시맨틱 토큰 기반 뱃지 컴포넌트.
    * [src/components/FloatingActionButton.js](file:///d:/development/mydiary/src/components/FloatingActionButton.js): 우측 하단 플로팅 버튼으로, 56×56 원형 및 라벨 텍스트가 포함된 확장형(Extended) FAB를 모두 지원.
  * **스크린 컴포넌트 리팩토링 및 중복 스타일 제거**:
    * [src/screens/StudentDetailScreen.js](file:///d:/development/mydiary/src/screens/StudentDetailScreen.js): 인쇄/공유 메뉴에 `ActionMenuItem` 적용, 기존 컴포넌트 분리 후 잔존하던 미사용 데드 스타일(`dialogCard`, `centerModalOverlay` 등 93줄) 완전 제거 (총 라인 수 1,509줄 → 1,378줄로 대폭 감축).
    * [src/screens/StudentListScreen.js](file:///d:/development/mydiary/src/screens/StudentListScreen.js): 학생 관리 6종 액션 메뉴에 `ActionMenuItem` 적용, 새 학생 등록에 `FloatingActionButton` 적용, 학생 상태 표시에 `StatusBadge` 적용 및 미사용 데드 스타일 100여 줄 제거 (총 라인 수 1,332줄 → 1,118줄로 대폭 감축).
    * [src/screens/ClassRecordScreen.js](file:///d:/development/mydiary/src/screens/ClassRecordScreen.js): 인쇄/공유 메뉴에 `ActionMenuItem` 적용, 플로팅 버튼에 `FloatingActionButton` 적용 및 중복 스타일 제거 (총 라인 수 1,729줄 → 1,662줄로 감축).
    * [src/screens/CalendarScreen.js](file:///d:/development/mydiary/src/screens/CalendarScreen.js): 플로팅 버튼에 `FloatingActionButton` 적용 및 중복 `fabButton` 스타일 제거.
    * [src/screens/HomeScreen.js](file:///d:/development/mydiary/src/screens/HomeScreen.js): 미사용 `statusBadge` 잔여 데드 스타일 21줄 정리.
  * **단위 테스트 스위트 확장**:
    * [__tests__/Components.test.js](file:///d:/development/mydiary/__tests__/Components.test.js): 신규 컴포넌트 3종에 대한 단위 테스트 추가 (총 테스트 수 27개 → 30개로 확장).

* **검증 수치 (Numbers)**:
  * 올인원 품질 게이트 (`npm run gate`): 100% 통과
  * ESLint 무결성: 에러 0건, 경고 0건
  * Jest 단위 테스트: 6개 스위트, 30개 테스트 전체 통과 (100% PASS)
  * 정기 프로젝트 건전성 정밀 감사: 96점 / 100점 달성 (StudentDetailScreen 대형 화면 경고 해제, 하드코딩 색상 287건 → 270건으로 감소)

* **미해결 과제 (Still open)**:
  * [docs/gaps.md](file:///d:/development/mydiary/docs/gaps.md)의 `[G1]` HWPX 복수 표 서식 레이아웃 프리셋(표준형, 서술형, 결재란 포함형) 다변화 작업 대기 중.

---

## 2026-10-27: 주간시간표 학생 선택 모달 키보드 가림 및 검색 UX 전면 개선 (by Antigravity)

* **반영 내역 (What landed)**:
  * **[src/screens/WeeklyPlanScreen.js](file:///d:/development/mydiary/src/screens/WeeklyPlanScreen.js) 학생 선택 모달 반응형 레이아웃 전환**:
    * 기존 바텀시트(`justifyContent: 'flex-end'`)로 고정되어 키보드가 올라올 때 검색창과 학생 목록 전체가 가려지던 문제를 해결.
    * `useWindowDimensions` 및 안드로이드/iOS 실시간 키보드 높이 추적(`keyboardHeight`)을 도입하여, 키보드 노출 시 화면 상단으로 안정적으로 위치하고 키보드 바로 위까지 남은 화면 전체를 학생 목록 스크롤 영역으로 동적 확보.
    * 비노출 시에는 화면 중앙 정렬 팝업 카드 다이얼로그(`borderRadius: 16`, 가로 여백 18dp)로 표시하여 시각적 위계 확립.
    * 검색창 내 검색어 즉시 삭제(원클릭 초기화) 버튼(`x-circle`) 추가 및 검색 결과 0건 시 안내 메시지 제공.
    * 학생 선택 모달 열릴 때 이전 검색어 자동 초기화 및 학생 선택 시 키보드 자동 닫기(`Keyboard.dismiss()`) 적용.

* **검증 수치 (Numbers)**:
  * 올인원 품질 게이트 (`npm run gate`): 100% 통과
  * ESLint 무결성: 에러 0건, 경고 0건
  * Jest 단위 테스트: 6개 스위트, 27개 테스트 전체 통과 (100% PASS)
  * 정기 프로젝트 건전성 정밀 감사: 96점 / 100점 달성

* **미해결 과제 (Still open)**:
  * [docs/gaps.md](file:///d:/development/mydiary/docs/gaps.md)의 `[G1]` HWPX 복수 표 서식 레이아웃 프리셋(표준형, 서술형, 결재란 포함형) 다변화 작업 대기 중.

---

## 2026-10-21: AI 중립적 전체 하네스 구축 및 .agents/ 개인화 분리 (by Gemini / Antigravity)

* **반영 내역 (What landed)**:
  * **루트 [AGENTS.md](file:///d:/development/mydiary/AGENTS.md) 신설**: Photocraft를 벤치마킹한 도구 중립적 최상위 마스터 헌장, 5분 오리엔테이션, 골든 룰, 작업 완료 게이트 명시.
  * **[docs/](file:///d:/development/mydiary/docs) 공용 엔지니어링 문서 허브 구축**:
    * [docs/INDEX.md](file:///d:/development/mydiary/docs/INDEX.md): 공식 통합 문서 허브 및 계층도
    * [docs/gaps.md](file:///d:/development/mydiary/docs/gaps.md): 잔여 기능 격차(G1~G5) 랭킹 및 스코어카드
    * [docs/architecture.md](file:///d:/development/mydiary/docs/architecture.md): 런타임 아키텍처, 스토리지 및 HWPX 파이프라인
    * [docs/development.md](file:///d:/development/mydiary/docs/development.md): 개발 환경 셋업, 구동 및 테스트 가이드
    * [docs/contributing.md](file:///d:/development/mydiary/docs/contributing.md): 신규 기능 추가 7단계 체크리스트
    * [docs/coding-standards.md](file:///d:/development/mydiary/docs/coding-standards.md): 순수 JS + @types, 코딩 표준
    * [docs/database-integrity.md](file:///d:/development/mydiary/docs/database-integrity.md): AsyncStorage 무결성, Cascade Delete
    * [docs/ui-design.md](file:///d:/development/mydiary/docs/ui-design.md): theme.js 디자인 토큰 및 UI 표준
    * [docs/decisions.md](file:///d:/development/mydiary/docs/decisions.md): 주요 아키텍처 결정 기록(ADR)
    * [docs/cross-platform-sync.md](file:///d:/development/mydiary/docs/cross-platform-sync.md): 모바일 ↔ 데스크톱 상호 동기화 표준
    * [docs/release-playbook.md](file:///d:/development/mydiary/docs/release-playbook.md): 버전 동기화 5개 파일 및 릴리즈 파이프라인
  * **[.coderabbit.yaml](file:///d:/development/mydiary/.coderabbit.yaml) AI PR 코드 리뷰 하네스 도입**: 한국어 전문 리뷰어 톤, AsyncStorage 데이터 무결성/Cascade Delete, HWPX KS X 6101 XML 유효성, theme.js 디자인 토큰 준수 여부 정밀 감사 지침 설정.
  * **[package.json](file:///d:/development/mydiary/package.json) 올인원 게이트 스크립트 추가**: `"gate": "npm run lint && npm test && npm run audit"`
  * **[.agents/AGENTS.md](file:///d:/development/mydiary/.agents/AGENTS.md) 개인 하네스 슬림화**: 루트 공용 하네스 상속 선언 및 성백진 개발자님 전용 1:1 페어 프로그래밍 규칙 집중.

* **검증 수치 (Numbers)**:
  * Jest 단위 테스트: 6개 스위트, 27개 테스트 전체 통과 (PASS)
  * ESLint 무결성: 에러 0건 유지
  * 프로젝트 정기 코드 감사: 통과 (Score >= 85)

* **미해결 과제 (Still open)**:
  * [docs/gaps.md](file:///d:/development/mydiary/docs/gaps.md)의 `[G1]` HWPX 복수 표 서식 레이아웃 프리셋(표준형, 서술형, 결재란 포함형) 다변화 작업 대기 중.
