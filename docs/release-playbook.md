# 🚀 MyDiary 모바일 공식 릴리즈 플레이북 (Release Playbook)

> **문서 목적**: MyDiary 스마트폰 앱의 시맨틱 버저닝, 버전 동기화 5개 파일, GitHub Actions CI/CD 기반 자동 릴리즈 파이프라인 표준을 규정합니다.  
> **최종 갱신일**: 2026-12-05  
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

1. **품질 검증 통과**: `npm run gate` (린트 오류 0건, 테스트 27개 통과, 9대 감사 통과 확인)
2. **5개 파일 버전 동기화**: 위 2번 항목 동기화
3. **한국어 커밋 및 푸시**:
   ```bash
   cmd /c git add .
   cmd /c git commit -m "chore: vX.Y.Z 릴리즈 마일스톤 동기화"
   cmd /c git push origin main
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
