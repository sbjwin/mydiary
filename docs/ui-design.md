# 🎨 MyDiary 모바일 UI 디자인 시스템 및 컴포넌트 표준 (UI Design)

> **문서 목적**: MyDiary 모바일 앱의 시각적 일관성과 2026년 표준 사용자 경험(UX) 품질을 보장하기 위한 디자인 시스템 가이드라인입니다.  
> **최종 갱신일**: 2026-12-05  
> **총괄 관리자**: 성백진 (`Sung Baekjin` / `sbjwin4271@gmail.com`)

---

## 1. 디자인 토큰 및 다크 모드 (`src/theme.js`, `src/context/ThemeContext.js`)

* 컴포넌트 내에 HEX 색상 코드(`#xxxxxx`)를 직접 하드코딩하지 않고, 반드시 `useTheme()` 훅을 통해 `theme.colors.*` 시맨틱 토큰을 사용합니다.
* **5대 색상 프리셋 × 3단 외관 모드(`system` | `light` | `dark`)**:
  * 프리셋: `classic`(클래식 슬레이트), `ocean`(오션 블루), `sage`(포레스트 세이지), `lavender`(로열 라벤더), `sunset`(웜 선셋)
  * `getTheme(themeId, isDark)`가 라이트/다크 전용 팔레트 및 시맨틱 토큰(`surface`, `surfaceVariant`, `cardBg`, `inputBg`, `outline`, `textPrimary`, `textSecondary`, `placeholder`, `success*`, `warning*`, `info*`, `amber*`, `error*`, `modalBackdrop`, `shadowColor`)을 일괄 생성합니다.
* **WCAG AA 명도 대비**: 모든 `TextInput`의 `placeholderTextColor`는 연한 테두리(`outline`) 대신 반드시 `theme.colors.placeholder`를 사용합니다.
* **둥근 모서리(Roundness)**: 카드는 기본 `roundness: 12`, 바텀시트 모달 상단은 `24`를 기준으로 통일합니다.

---

## 2. 타이포그래피, Safe Area 및 공용 컴포넌트 표준

* **폰트/텍스트 계층**: 헤더(18~20pt Bold), 카드 제목(15~16pt Semi-bold/Bold), 본문(14pt), 부가정보(11.5~12pt). 11pt 미만 초소형 폰트 사용을 지양합니다.
* **Edge-to-Edge & Safe Area 준수**: `App.js` 최상단에 `SafeAreaProvider`를 배치하고, 화면 및 모달에서는 `react-native-safe-area-context`의 `SafeAreaView`와 `useSafeAreaInsets()`만 사용합니다.
* **공용 UI 모듈 재사용**:
  * 상태 뱃지: `StatusBadge` (`재원` / `휴회` / `수업 예정` / `일지 완료`) — `'휴원'` 대신 **`'휴회'`**로 용어를 통일합니다.
  * 세그먼트 탭: `SegmentedControl` (접근성 `tablist`/`tab` 역할 및 최소 40~44dp 높이 보장).
  * 학생 선택 모달: `StudentPickerModal` (이름·학교·전화번호 검색 통합).
  * 바텀시트 메뉴 행: `ActionMenuItem` (`Feather` 및 `MaterialCommunityIcons` 동시 지원).
  * 키보드 추적 훅: `useKeyboardHeight` (`Keyboard.addListener` 단일 소스).
* **아이콘 일관성**: 상태·시간·메모 UI 표기 시 OS별 렌더링 편차가 있는 이모지 대신 `Feather` / `MaterialCommunityIcons` 벡터 아이콘을 사용합니다.

---

## 3. 피드백 및 모달·다이얼로그 표준

* **비차단 Toast (`ToastProvider` / `useToast`)**: 저장·수정·복사·백업 완료 등 단순 결과 피드백은 사용자 조작을 막는 `Alert.alert` 대신 하단 플로팅 Toast로 표시합니다.
* **파괴적/중요 확인 (`ConfirmModal`)**: 삭제, 데이터 복원, 시간표 덮어쓰기, 미저장 이탈 확인 등 중요한 분기는 일관된 `ConfirmModal`로 처리합니다.
* **모달 배경 및 버튼**: 반투명 배경(`theme.colors.modalBackdrop`) 위에 중앙 다이얼로그 또는 하단 시트 형태를 유지하며, '확인/저장'은 `theme.colors.primary`, '삭제/위험'은 `theme.colors.error`를 사용합니다.
