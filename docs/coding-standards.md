# 📐 MyDiary 모바일 코딩 표준 및 코드 작성 규약 (Coding Standards)

> **문서 목적**: MyDiary 프로젝트에서 AI 에이전트 및 인간 기여자가 코드를 작성·수정할 때 준수해야 하는 공식 코딩 규칙입니다.  
> **최종 갱신일**: 2026-12-09  
> **총괄 관리자**: 성백진 (`Sung Baekjin` / `sbjwin4271@gmail.com`)

---

## 1. 변수 및 아키텍처 일관성 유지

* **기존 네이밍 컨벤션 준수**: 기존에 정의된 변수명, 컴포넌트명, 헬퍼 함수명, 스타일 키명을 임의로 변경하거나 축약하지 않습니다.
* **최소 침습적 수정(Minimal-Diff)**: 불필요한 대규모 리팩토링이나 디렉토리 구조 변경을 금지하며, 요구된 기능 변경에 필요한 부분만 정밀하게 수정합니다.

---

## 2. 문법적 일관성 및 React 19 / RN 최적화

* **모던 표준 문법**: ES6+, React Hooks(`useState`, `useEffect`, `useMemo`, `useCallback`) 패턴을 일관되게 사용합니다.
* **렌더링 최적화**: FlatList 또는 대규모 리스트(시간표, 일지 목록) 렌더링 시 불필요한 리렌더링을 방지하고 `keyExtractor`, `useCallback` 등을 적극 활용하여 메모리와 성능을 최적화합니다.
* **New Architecture 호환성**: 외부 라이브러리 추가 시 React Native New Architecture(Fabric & TurboModules)를 지원하는지 반드시 확인합니다.

---

## 3. 코드 스타일 및 주석

* **가독성 최우선**: 기계적으로 생성된 boilerplate 느낌을 지양하고, 사람이 작성한 것처럼 직관적이고 깔끔한 구조를 유지합니다.
* **명확한 한국어 주석**: 복잡한 비즈니스 로직(주간 날짜 계산, 일지-학생 연쇄 삭제, 서명 키 연동 등)에는 개발자가 한눈에 파악할 수 있는 친절한 한국어 주석을 작성합니다.

---

## 4. 프로젝트 개발자(제작자) 정보 표준

앱 내 정보 화면, 설정, 저작권 표기, 라이선스, 주석 등에 개발자 정보 기재 시 다음 정보를 통일되게 사용합니다:
* **성명**: `Sung Baekjin (성백진)`
* **이메일**: `sbjwin4271@gmail.com`

---

## 5. 언어 및 타입 정책 (TypeScript `strict: true`)

* **전면 TypeScript 적용**: `src/`, `App.tsx`, `__tests__/` 하위 모든 애플리케이션 및 테스트 코드는 TypeScript(`.ts`/`.tsx`)로 작성하며 `tsconfig.json`의 `strict: true`를 준수합니다.
* **제로 번들 오버헤드 원칙 (`enum`/`namespace` 금지)**: 타입 선언은 컴파일 시 완전히 소거되는 `type`, `interface`, `as const`만 사용하며, 런타임 코드를 생성하는 `enum` 및 `namespace` 선언을 금지합니다.
* **JavaScript 유지 범위**: Expo 엔트리(`index.js`), Jest 셋업(`jest.setup.js`), 개발/배포 스크립트(`scripts/*.js`), 루트 설정 파일은 JavaScript로 유지합니다.
* **정적 타입 검증 의무**: 작업 완료 시 `npm run typecheck` 및 `npm run gate` 오류 0건을 필수로 통과해야 합니다.
