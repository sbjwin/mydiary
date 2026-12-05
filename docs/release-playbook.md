# 🚀 MyDiary 모바일 공식 릴리즈 플레이북 (Release Playbook)

> **문서 목적**: MyDiary 스마트폰 앱의 시맨틱 버저닝, 버전 동기화 5개 파일, GitHub Actions CI/CD 기반 자동 릴리즈 파이프라인 표준을 규정합니다.  
> **최종 갱신일**: 2026-12-06  
> **총괄 관리자**: 성백진 (`Sung Baekjin` / `sbjwin4271@gmail.com`)

---

## 1. 버전 관리 정책

* **일상 개발 단계**: 개별 기능 추가, UI 수정, 버그 수정 등 일상 작업 커밋마다 버전을 올리지 않습니다.
* **공식 릴리즈 단계**: 개발자가 릴리즈(배포/빌드)를 명시적으로 요청하거나 마일스톤이 완료되었을 때만 누적된 변경 사항을 종합하여 **1회 버전 업**을 제안/수행합니다.

---

## 2. 버전 동기화 필수 파일 (5곳 동시 업데이트)

공식 릴리즈 시 다음 5개 파일의 버전을 반드시 일치시킵니다:
1. `package.json` -> `"version": "X.Y.Z"`
2. `app.json` -> `expo.version: "X.Y.Z"`, `expo.android.versionCode: N`, `expo.ios.buildNumber: "N"`
3. `android/app/build.gradle` & `ios/mydiary.xcodeproj/project.pbxproj` -> Android `versionName`/`versionCode` 및 iOS `MARKETING_VERSION`/`CURRENT_PROJECT_VERSION` 동기화
4. `README.md` -> 타이틀 및 주요 버전 표기(`vX.Y.Z`) 동기화 (또는 `npm run sync-version` 실행)
5. `src/screens/HelpScreen.js` -> 버전 표기 동적 연동 확인 및 신규 기능 가이드/FAQ 동기화

---

## 3. Semantic Versioning (vX.Y.Z) 원칙

* **Patch (vX.Y.Z+1)**: 버그 수정(`fix`), UI/스타일 미세 조정(`style`), 내부 리팩토링(`refactor`) 위주의 릴리즈
* **Minor (vX.Y+1.0)**: 새로운 화면/기능 추가(`feat`), 기존 데이터와 호환되는 주요 기능 확장이 포함된 릴리즈
* **Major (vX+1.0.0)**: 하위 호환되지 않는 AsyncStorage DB 스키마 변경, 앱 구조 전면 개편(`BREAKING CHANGE`)이 포함된 릴리즈

---

## 4. GitHub Actions CI/CD 기반 자동 배포 워크플로우

1. **품질 검증 통과**: `npm run gate` (린트 오류 0건, Jest 41개 테스트 통과, 프로젝트 감사 100점 확인)
2. **5개 파일 버전 동기화**: 위 2번 항목 동기화
3. **한국어 커밋 및 푸시 (100% 한국어, 영문 prefix 금지)**:
   ```bash
   cmd /c node scripts/git-achievement.js direct "vX.Y.Z 공식 마이너 릴리즈 마일스톤 버전 동기화"
   ```
4. **Git 태그 생성 및 푸시 (자동 릴리즈 트리거)**:
   ```bash
   cmd /c git tag vX.Y.Z
   cmd /c git push origin vX.Y.Z
   ```
5. **결과 확인**:
   * Android: GitHub Actions의 `android-release.yml`이 실행되어 서명된 릴리즈 APK를 자동 빌드하고 [GitHub Releases](https://github.com/sbjwin/mydiary/releases)에 등록합니다.
   * iOS: GitHub Actions의 `ios-release.yml`(`macos-26`, Xcode 26 / Swift 6.2+)이 실행되어 무료 미서명 `MyDiary-vX.Y.Z-unsigned.ipa`를 자동 빌드하고 GitHub Releases 및 Workflow Artifact로 배포합니다.

---

## 5. iOS 무료 미서명 CI/CD 자동 빌드 & 설치 안내 (`ios-release.yml`)

`ios-release.yml`은 **Apple 유료 개발자 계정($99/년) 및 별도 인증서 Secret 없이도** 무료로 iOS `.ipa`를 자동 빌드·배포하도록 구성되어 있습니다.

* **동작 방식**:
  * **`main` 브랜치 커밋/푸시**: 무료 미서명 `MyDiary-vX.Y.Z-unsigned.ipa`를 빌드하여 GitHub Actions Workflow Artifact로 업로드하며, 현재 버전 태그(`vX.Y.Z`)의 GitHub Release가 이미 존재하면 해당 릴리즈에도 자동 첨부합니다.
  * **버전 태그(`v*.*.*`) 푸시**: 공식 GitHub Release 생성(또는 업데이트)과 동시에 `MyDiary-vX.Y.Z-unsigned.ipa`를 자동 첨부합니다.
  * **수동 실행(`workflow_dispatch`)**: 원하는 릴리즈 태그명(`release_version`)과 릴리즈 첨부 여부(`publish_to_release`)를 지정해 언제든 빌드할 수 있습니다.
* **아이폰 설치 방법 (무료 사이드로딩)**:
  * GitHub Releases 또는 Actions Artifact에서 `MyDiary-vX.Y.Z-unsigned.ipa`를 다운로드한 뒤 **Sideloadly**, **AltStore**, **SideStore**를 통해 개인 무료 Apple ID로 재서명하여 기기에 설치합니다. (무료 계정 정책상 7일마다 갱신 필요)
* **선택 환경 변수 & 향후 정식 서명 전환**:
  * iOS Google Sign-In 사용 시 Repository Secret에 `EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID`를 추가할 수 있습니다.
  * 추후 Apple Developer Program 가입 후 정식 App Store / TestFlight 배포가 필요해지면 `xcodebuild -exportArchive` 및 App Store Connect API Key 단계를 추가해 전환할 수 있습니다.

---

## 6. iOS CI/CD 검증 트러블슈팅 & 불변 규칙 (Expo 57 + RN 0.86)

실제 GitHub Actions `macos-26` 빌드를 통해 검증 완료된 4대 핵심 해법입니다 (`scripts/audit-project.js` `[6/6]`에서 자동 회귀 감시):

| 증상 / 실패 지점 | 근본 원인 | 검증된 불변 해법 |
|---|---|---|
| `pod install` 중 `expo-modules-autolinking` `ENOENT` | `@bam.tech/react-native-make/react-native.config.js`가 `cwd` 기준(`.`)으로 `node_modules`를 조회하여 `ios/` 내부 실행 시 실패 | 해당 미사용 패키지 완전 제거 및 `cwd` 종속 `react-native.config.js` 패키지 도입 금지 |
| `AppCheckCore` Swift Pod 정적 라이브러리 통합 실패 | `GoogleUtilities`, `RecaptchaInterop`에 모듈 맵 미생성 (단, 전역 `use_modular_headers!`는 RN C++ Pod 충돌 유발) | `ios/Podfile` `target 'mydiary'` 내 `pod 'GoogleUtilities', :modular_headers => true` 및 `pod 'RecaptchaInterop', :modular_headers => true` 선택 지정 |
| `Build ExpoModulesJSI xcframework` `exit code 65` | `expo-modules-jsi/apple/Package.swift`가 `swift-tools-version: 6.2` 요구 (`macos-15` Xcode 16 미지원) | `.github/workflows/ios-release.yml` 러너 **`macos-26`**(Xcode 26 / Swift 6.2+) 유지 및 실패 시 `error:` 요약 출력 |
| 리소스 번들 서명 충돌 & Node 경로 누락 | Xcode 14~26에서 `*.bundle` 타겟 서명 요구 및 Xcode 스크립트 페이즈의 Node 바이너리 탐색 실패 | `ios/Podfile` `post_install`의 `com.apple.product-type.bundle` `CODE_SIGNING_ALLOWED='NO'` + `ios/.xcode.env.local` `NODE_BINARY` + `xcodebuild archive` `CODE_SIGNING_ALLOWED=NO` 유지 |

* **로컬 사전 검증 명령어 (`ios/` 기준)**:
  ```bash
  cmd /c "cd /d d:\development\mydiary\ios & npx expo-modules-autolinking react-native-config --json --platform ios"
  cmd /c "cd /d d:\development\mydiary\ios & npx expo-modules-autolinking resolve --json --platform apple"
  ```
