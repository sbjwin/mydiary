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
   * iOS: GitHub Actions의 `ios-release.yml`(`macos-15`)이 동시에 실행되어 iOS `.ipa`를 자동 빌드하고 GitHub Releases 및 Workflow Artifact로 배포합니다.

---

## 5. iOS CI/CD 자동 빌드 & TestFlight 배포 설정 (`ios-release.yml`)

`ios-release.yml`은 등록된 GitHub Secrets 유무에 따라 **미서명 모드**와 **정식 서명(+TestFlight) 모드**를 자동 분기합니다:

* **기본 모드 (인증서 미등록 시 - 무료)**:
  * 추가 Secret 없이도 `MyDiary-vX.Y.Z-unsigned.ipa`를 자동 빌드하여 GitHub Releases/아티팩트에 업로드합니다(AltStore/Sideloadly 설치 및 iOS 네이티브 빌드 검증용).
* **정식 서명 & TestFlight 자동 업로드 모드** (Apple Developer Program 등록 후 아래 GitHub Repository Secrets 추가 시 자동 활성화):

| Secret 이름 | 용도 |
|---|---|
| `IOS_CERTIFICATE_BASE64` | Apple Distribution 인증서(`.p12`) Base64 인코딩 문자열 |
| `IOS_CERTIFICATE_PASSWORD` | `.p12` 인증서 비밀번호 |
| `IOS_PROVISIONING_PROFILE_BASE64` | App Store 또는 Ad-Hoc 프로비저닝 프로파일(`.mobileprovision`) Base64 |
| `IOS_TEAM_ID` | Apple Developer 10자리 Team ID |
| `APP_STORE_CONNECT_API_KEY_BASE64` | *(TestFlight 자동 업로드용 선택)* App Store Connect API Key(`.p8`) Base64 |
| `APP_STORE_CONNECT_KEY_ID` | *(선택)* API Key ID |
| `APP_STORE_CONNECT_ISSUER_ID` | *(선택)* API Issuer ID |
| `EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID` | *(선택)* iOS Google Sign-In 클라이언트 ID |
