/**
 * MyDiary 도움말용 6대 기능 고화질 화면 캡처 PNG 생성 스크립트
 * 실행: node scripts/generate-guide-screenshots.js
 */

const fs = require('fs');
const os = require('os');
const path = require('path');
const { execFileSync } = require('child_process');

const PROJECT_ROOT = path.resolve(__dirname, '..');
const OUTPUT_DIR = path.join(PROJECT_ROOT, 'assets', 'guide');

const BROWSER_CANDIDATES = [
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  'C:/Program Files/Microsoft/Edge/Application/msedge.exe',
];

const findBrowserBinary = () => {
  const found = BROWSER_CANDIDATES.find((candidate) => fs.existsSync(candidate));
  if (!found) {
    throw new Error('헤드리스 캡처에 필요한 Chrome 또는 Edge 브라우저를 찾을 수 없습니다.');
  }
  return found;
};

const renderPhoneShell = ({ headerTitle, headerActionHtml = '', activeTab, bodyHtml, overlayHtml = '' }) => `<!DOCTYPE html>
<html lang="ko">
<head>
<meta charset="UTF-8" />
<style>
  * { box-sizing: border-box; margin: 0; padding: 0; }
  html, body {
    width: 440px;
    height: 680px;
    overflow: hidden;
    font-family: 'Malgun Gothic', '맑은 고딕', 'Apple SD Gothic Neo', sans-serif;
    background: #e9eff4;
    color: #1a1c1e;
    -webkit-font-smoothing: antialiased;
  }
  .phone {
    position: relative;
    width: 440px;
    height: 680px;
    background: #f1f4f7;
    display: flex;
    flex-direction: column;
    overflow: hidden;
  }
  .statusbar {
    height: 26px;
    background: #ffffff;
    padding: 0 18px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    font-size: 11px;
    font-weight: 700;
    color: #1a1c1e;
  }
  .status-icons { display: flex; gap: 6px; align-items: center; font-size: 10px; color: #44474e; }
  .app-header {
    height: 46px;
    background: #ffffff;
    border-bottom: 1px solid #d7dade;
    padding: 0 16px;
    display: flex;
    align-items: center;
    justify-content: space-between;
  }
  .app-header-title {
    font-size: 16px;
    font-weight: 800;
    color: #1a1c1e;
    letter-spacing: -0.3px;
  }
  .content {
    flex: 1;
    padding: 12px 14px;
    overflow: hidden;
    display: flex;
    flex-direction: column;
    gap: 10px;
  }
  .tabbar {
    height: 54px;
    background: #ffffff;
    border-top: 1px solid #d7dade;
    display: flex;
    align-items: center;
    justify-content: space-around;
    padding: 0 6px;
  }
  .tab-item {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 2px;
    font-size: 10px;
    font-weight: 600;
    color: #64748b;
  }
  .tab-item.active {
    color: #4a7c92;
    font-weight: 800;
  }
  .tab-dot {
    width: 22px;
    height: 22px;
    border-radius: 7px;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 13px;
  }
  .tab-item.active .tab-dot {
    background: #e0f2f1;
    color: #4a7c92;
  }
  .callout-box {
    position: relative;
    border: 2px dashed #ea580c;
    border-radius: 13px;
    box-shadow: 0 0 0 2px rgba(234, 88, 12, 0.08);
  }
  .badge-num {
    position: absolute;
    z-index: 30;
    width: 22px;
    height: 22px;
    border-radius: 11px;
    background: #ea580c;
    color: #ffffff;
    font-size: 12px;
    font-weight: 800;
    display: flex;
    align-items: center;
    justify-content: center;
    border: 2px solid #ffffff;
    box-shadow: 0 2px 6px rgba(0, 0, 0, 0.25);
  }
  .card {
    background: #ffffff;
    border-radius: 12px;
    padding: 12px;
    border: 1px solid #e2e8f0;
    box-shadow: 0 1px 4px rgba(15, 23, 42, 0.05);
  }
  .pill {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    padding: 3px 8px;
    border-radius: 999px;
    font-size: 10.5px;
    font-weight: 700;
  }
  .seg-wrap {
    display: flex;
    background: #e2e8f0;
    padding: 3px;
    border-radius: 10px;
    gap: 3px;
  }
  .seg-btn {
    flex: 1;
    text-align: center;
    padding: 6px 8px;
    border-radius: 8px;
    font-size: 11.5px;
    font-weight: 700;
    color: #44474e;
  }
  .seg-btn.active {
    background: #ffffff;
    color: #4a7c92;
    box-shadow: 0 1px 3px rgba(0, 0, 0, 0.08);
  }
  .fab {
    position: absolute;
    right: 16px;
    bottom: 68px;
    width: 48px;
    height: 48px;
    border-radius: 24px;
    background: #4a7c92;
    color: #ffffff;
    font-size: 24px;
    font-weight: 700;
    display: flex;
    align-items: center;
    justify-content: center;
    box-shadow: 0 4px 12px rgba(74, 124, 146, 0.35);
    z-index: 10;
  }
</style>
</head>
<body>
<div class="phone">
  <div class="statusbar">
    <span>09:41</span>
    <span class="status-icons">LTE ●●● 🔋 92%</span>
  </div>
  <div class="app-header">
    <span class="app-header-title">${headerTitle}</span>
    ${headerActionHtml}
  </div>
  <div class="content">
    ${bodyHtml}
  </div>
  ${overlayHtml}
  <div class="tabbar">
    ${[
    { id: 'home', label: '홈', sym: '⌂' },
    { id: 'weekly', label: '주간시간표', sym: '☷' },
    { id: 'calendar', label: '달력', sym: '◫' },
    { id: 'students', label: '학생', sym: '☺' },
    { id: 'settings', label: '설정', sym: '⚙' },
  ].map((tab) => `
      <div class="tab-item ${activeTab === tab.id ? 'active' : ''}">
        <div class="tab-dot">${tab.sym}</div>
        <span>${tab.label}</span>
      </div>
    `).join('')}
  </div>
</div>
</body>
</html>`;

const SCREENS = [
  {
    filename: 'guide-1-home.png',
    render: () => renderPhoneShell({
      headerTitle: 'MyDiary 홈',
      headerActionHtml: '<span class="pill" style="background:#e0f2f1;color:#004d40;">v2.7.0</span>',
      activeTab: 'home',
      bodyHtml: `
        <div style="display:flex;justify-content:space-between;align-items:center;padding:2px 2px;">
          <div>
            <div style="font-size:17px;font-weight:800;color:#1a1c1e;">안녕하세요, 선생님</div>
            <div style="font-size:11.5px;color:#44474e;margin-top:2px;">2026년 12월 6일 <span class="pill" style="background:#e0f2f1;color:#4a7c92;padding:1px 7px;">일요일</span></div>
          </div>
        </div>

        <div class="callout-box" style="background:#ffffff;padding:12px;">
          <span class="badge-num" style="top:-9px;left:-8px;">1</span>
          <div style="display:flex;align-items:center;gap:10px;">
            <div style="width:34px;height:34px;border-radius:10px;background:#e0f2f1;color:#4a7c92;display:flex;align-items:center;justify-content:center;font-weight:800;">✓</div>
            <div style="flex:1;">
              <div style="font-size:12.5px;font-weight:800;">오늘 수업 <span style="color:#4a7c92;">4건</span> 중 <span style="color:#059669;">2건 일지 완료</span> (50%)</div>
              <div style="font-size:10.5px;color:#64748b;margin-top:2px;">남은 수업 일지 2건이 작성 대기 중입니다.</div>
            </div>
          </div>
          <div style="margin-top:9px;height:7px;background:#e2e8f0;border-radius:4px;overflow:hidden;">
            <div style="width:50%;height:100%;background:#4a7c92;border-radius:4px;"></div>
          </div>
        </div>

        <div class="callout-box" style="padding:4px;">
          <span class="badge-num" style="top:-9px;right:-8px;">2</span>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">
            <div class="card" style="padding:10px;">
              <div style="font-size:11px;font-weight:700;color:#059669;">👥 수강생 현황</div>
              <div style="font-size:18px;font-weight:800;margin-top:4px;">재원 12명</div>
              <div style="font-size:10px;color:#64748b;margin-top:2px;">휴회 2명 · 전체 14명</div>
            </div>
            <div class="card" style="padding:10px;background:#f7fafd;">
              <div style="font-size:11px;font-weight:700;color:#4a7c92;">📄 이번 주 보고서</div>
              <div style="font-size:14px;font-weight:800;color:#4a7c92;margin-top:6px;">바로 내보내기 ›</div>
              <div style="font-size:10px;color:#64748b;margin-top:2px;">HWPX / DOCX / PDF</div>
            </div>
          </div>
        </div>

        <div>
          <div style="font-size:13px;font-weight:800;margin-bottom:11px;">오늘의 방문 수업 일정</div>
          <div class="callout-box" style="padding:3px;">
            <span class="badge-num" style="top:-9px;left:-8px;">3</span>
            <div style="display:flex;flex-direction:column;gap:7px;">
              <div class="card" style="padding:9px 11px;display:flex;justify-content:space-between;align-items:center;">
                <div>
                  <div style="font-size:12.5px;font-weight:800;">14:00 · 김민준 (초6)</div>
                  <div style="font-size:10.5px;color:#64748b;margin-top:2px;">수학 심화 · 분수의 나눗셈</div>
                </div>
                <span class="pill" style="background:#ecfdf5;color:#059669;">일지 완료</span>
              </div>
              <div class="card" style="padding:9px 11px;display:flex;justify-content:space-between;align-items:center;">
                <div>
                  <div style="font-size:12.5px;font-weight:800;">16:00 · 이서연 (중2)</div>
                  <div style="font-size:10.5px;color:#64748b;margin-top:2px;">영어 문법 · 터치하여 일지 작성 ›</div>
                </div>
                <span class="pill" style="background:#fef3c7;color:#b45309;">작성 대기</span>
              </div>
            </div>
          </div>
        </div>

        <div class="callout-box" style="padding:4px;">
          <span class="badge-num" style="top:-9px;right:-8px;">4</span>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">
            <div style="background:#4a7c92;color:#ffffff;border-radius:10px;padding:10px;text-align:center;font-size:11.5px;font-weight:800;">✎ 일지 바로 작성</div>
            <div style="background:#ffffff;color:#4a7c92;border:1px solid #4a7c92;border-radius:10px;padding:10px;text-align:center;font-size:11.5px;font-weight:800;">＋ 새 학생 등록</div>
          </div>
        </div>
      `,
    }),
  },
  {
    filename: 'guide-2-weekly.png',
    render: () => renderPhoneShell({
      headerTitle: '주간 시간표',
      headerActionHtml: `
        <div class="callout-box" style="padding:2px 4px;border-radius:8px;">
          <span class="badge-num" style="top:-6px;right:-8px;width:19px;height:19px;font-size:11px;">4</span>
          <span class="pill" style="background:#4a7c92;color:#ffffff;padding:5px 10px;">⬇ 보고서 내보내기</span>
        </div>
      `,
      activeTab: 'weekly',
      bodyHtml: `
        <div class="callout-box" style="padding:3px;">
          <span class="badge-num" style="top:-9px;left:-8px;">1</span>
          <div class="seg-wrap">
            <div class="seg-btn active">주간 전체 표</div>
            <div class="seg-btn">요일별 타임라인</div>
          </div>
        </div>

        <div class="callout-box card" style="padding:8px 12px;display:flex;align-items:center;justify-content:space-between;">
          <span class="badge-num" style="top:-9px;right:-8px;">2</span>
          <span style="font-weight:800;color:#4a7c92;">‹</span>
          <div style="text-align:center;">
            <div style="font-size:13px;font-weight:800;">2026년 12월 1주차 <span class="pill" style="background:#e0f2f1;color:#004d40;padding:1px 6px;">이번 주</span></div>
            <div style="font-size:10px;color:#64748b;">11/30(월) ~ 12/06(일) · [이번 주로]</div>
          </div>
          <span style="font-weight:800;color:#4a7c92;">›</span>
        </div>

        <div class="callout-box card" style="padding:8px;flex:1;display:flex;flex-direction:column;">
          <span class="badge-num" style="top:-9px;left:-8px;">3</span>
          <div style="display:grid;grid-template-columns:46px repeat(5,1fr);gap:4px;font-size:10px;font-weight:800;text-align:center;margin-bottom:5px;">
            <div style="background:#e2e8f0;padding:5px 2px;border-radius:5px;">시간</div>
            <div style="background:#e2e8f0;padding:5px 2px;border-radius:5px;">월</div>
            <div style="background:#e2e8f0;padding:5px 2px;border-radius:5px;">화</div>
            <div style="background:#4a7c92;color:#ffffff;padding:5px 2px;border-radius:5px;">수(오늘)</div>
            <div style="background:#e2e8f0;padding:5px 2px;border-radius:5px;">목</div>
            <div style="background:#e2e8f0;padding:5px 2px;border-radius:5px;">금</div>
          </div>
          ${[
    {
      time: '14:00',
      cells: [
        '<div style="background:#e0f2f1;color:#004d40;padding:5px 3px;border-radius:6px;font-size:9.5px;font-weight:700;">김민준<br/><span style="font-size:8.5px;color:#059669;">정규</span></div>',
        '<div style="border:1px dashed #cbd5e1;border-radius:6px;display:flex;align-items:center;justify-content:center;color:#94a3b8;font-size:13px;">+</div>',
        '<div style="background:#e0f2f1;color:#004d40;padding:5px 3px;border-radius:6px;font-size:9.5px;font-weight:700;">김민준<br/><span style="font-size:8.5px;color:#059669;">정규</span></div>',
        '<div style="background:#fef3c7;color:#92400e;padding:5px 3px;border-radius:6px;font-size:9.5px;font-weight:700;">박지우<br/><span style="font-size:8.5px;">⇒이번주</span></div>',
        '<div style="border:1px dashed #cbd5e1;border-radius:6px;display:flex;align-items:center;justify-content:center;color:#94a3b8;font-size:13px;">+</div>',
      ],
    },
    {
      time: '16:00',
      cells: [
        '<div style="background:#e0f2fe;color:#0369a1;padding:5px 3px;border-radius:6px;font-size:9.5px;font-weight:700;">이서연<br/><span style="font-size:8.5px;">영어</span></div>',
        '<div style="background:#e0f2fe;color:#0369a1;padding:5px 3px;border-radius:6px;font-size:9.5px;font-weight:700;">최도윤<br/><span style="font-size:8.5px;">국어</span></div>',
        '<div style="background:#e0f2fe;color:#0369a1;padding:5px 3px;border-radius:6px;font-size:9.5px;font-weight:700;">이서연<br/><span style="font-size:8.5px;">영어</span></div>',
        '<div style="border:1px dashed #cbd5e1;border-radius:6px;display:flex;align-items:center;justify-content:center;color:#94a3b8;font-size:13px;">+</div>',
        '<div style="background:#ecfdf5;color:#059669;padding:5px 3px;border-radius:6px;font-size:9.5px;font-weight:700;">최도윤<br/><span style="font-size:8.5px;">보강</span></div>',
      ],
    },
    {
      time: '18:00',
      cells: [
        '<div style="border:1px dashed #cbd5e1;border-radius:6px;display:flex;align-items:center;justify-content:center;color:#94a3b8;font-size:13px;">+</div>',
        '<div style="background:#ede9fe;color:#5b21b6;padding:5px 3px;border-radius:6px;font-size:9.5px;font-weight:700;">정하은<br/><span style="font-size:8.5px;">수학</span></div>',
        '<div style="border:1px dashed #cbd5e1;border-radius:6px;display:flex;align-items:center;justify-content:center;color:#94a3b8;font-size:13px;">+</div>',
        '<div style="background:#ede9fe;color:#5b21b6;padding:5px 3px;border-radius:6px;font-size:9.5px;font-weight:700;">정하은<br/><span style="font-size:8.5px;">수학</span></div>',
        '<div style="border:1px dashed #cbd5e1;border-radius:6px;display:flex;align-items:center;justify-content:center;color:#94a3b8;font-size:13px;">+</div>',
      ],
    },
  ].map((row) => `
            <div style="display:grid;grid-template-columns:46px repeat(5,1fr);gap:4px;margin-bottom:5px;min-height:48px;">
              <div style="background:#f1f5f9;border-radius:5px;display:flex;align-items:center;justify-content:center;font-size:10px;font-weight:800;color:#44474e;">${row.time}</div>
              ${row.cells.join('')}
            </div>
          `).join('')}
          <div style="margin-top:auto;background:#f7fafd;border-radius:8px;padding:8px 10px;font-size:10.5px;color:#44474e;border:1px solid #e2e8f0;">
            <b>📞 주간 메모 / 전화 관리</b> · 김민준 모 12/8 시험 범위 안내 완료
          </div>
        </div>
      `,
    }),
  },
  {
    filename: 'guide-3-calendar.png',
    render: () => renderPhoneShell({
      headerTitle: '달력 & 수업 일지',
      headerActionHtml: '<span class="pill" style="background:#f1f5f9;color:#4a7c92;">🖨 일지 출력</span>',
      activeTab: 'calendar',
      bodyHtml: `
        <div class="callout-box card" style="padding:10px 12px;">
          <span class="badge-num" style="top:-9px;left:-8px;">1</span>
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
            <span style="font-weight:800;color:#4a7c92;">‹</span>
            <span style="font-size:13px;font-weight:800;">2026년 12월</span>
            <span style="font-weight:800;color:#4a7c92;">›</span>
          </div>
          <div style="display:grid;grid-template-columns:repeat(7,1fr);text-align:center;font-size:10px;color:#64748b;font-weight:700;margin-bottom:5px;">
            <span style="color:#be123c;">일</span><span>월</span><span>화</span><span>수</span><span>목</span><span>금</span><span style="color:#0284c7;">토</span>
          </div>
          <div style="display:grid;grid-template-columns:repeat(7,1fr);gap:3px;text-align:center;font-size:11px;">
            ${[
    '', '', 1, 2, 3, 4, 5,
    6, 7, 8, 9, 10, 11, 12,
    13, 14, 15, 16, 17, 18, 19,
  ].map((day) => {
    if (!day) return '<div></div>';
    const selected = day === 6;
    const hasDot = [2, 3, 5, 6, 8, 10, 12].includes(day);
    return `<div style="padding:4px 0;border-radius:14px;${selected ? 'background:#4a7c92;color:#ffffff;font-weight:800;' : ''}">
                <div>${day}</div>
                <div style="height:4px;display:flex;justify-content:center;">${hasDot ? `<span style="width:4px;height:4px;border-radius:2px;background:${selected ? '#ffffff' : '#4a7c92'};display:block;"></span>` : ''}</div>
              </div>`;
  }).join('')}
          </div>
        </div>

        <div style="font-size:12.5px;font-weight:800;padding:0 2px;">12월 6일 (일) 수업 일지 (2건)</div>

        <div class="callout-box" style="padding:3px;">
          <span class="badge-num" style="top:-9px;right:-8px;">2</span>
          <div style="display:flex;flex-direction:column;gap:8px;">
            <div class="card" style="padding:10px;">
              <div style="display:flex;justify-content:space-between;align-items:center;">
                <span style="font-size:13px;font-weight:800;">김민준 · 수학</span>
                <span class="pill" style="background:#e0f2f1;color:#004d40;">14:00</span>
              </div>
              <div style="font-size:11px;color:#44474e;margin-top:4px;">• 수업내용: 분수 나눗셈 응용 문제 풀이 12문항</div>
              <div style="font-size:10.5px;color:#64748b;margin-top:2px;">• 과제: 워크북 p.42~45 오답 정리</div>
            </div>
            <div class="card" style="padding:10px;">
              <div style="display:flex;justify-content:space-between;align-items:center;">
                <span style="font-size:13px;font-weight:800;">박지우 · 영어</span>
                <span class="pill" style="background:#e0f2fe;color:#0369a1;">16:30</span>
              </div>
              <div style="font-size:11px;color:#44474e;margin-top:4px;">• 수업내용: 관계대명사 that/which 구분 연습</div>
              <div style="font-size:10.5px;color:#64748b;margin-top:2px;">• 과제: 영작 10문장 작성해 오기</div>
            </div>
          </div>
        </div>
      `,
      overlayHtml: `
        <div class="fab" style="border:2px dashed #ea580c;">
          +
          <span class="badge-num" style="top:-8px;left:-8px;">3</span>
        </div>
      `,
    }),
  },
  {
    filename: 'guide-4-students.png',
    render: () => renderPhoneShell({
      headerTitle: '학생 주소록 (14명)',
      headerActionHtml: '<span class="pill" style="background:#e0f2f1;color:#4a7c92;">+ 학생 등록</span>',
      activeTab: 'students',
      bodyHtml: `
        <div class="callout-box" style="padding:4px;background:#ffffff;">
          <span class="badge-num" style="top:-9px;left:-8px;">1</span>
          <div style="background:#f1f4f7;border-radius:8px;padding:7px 10px;font-size:11.5px;color:#64748b;margin-bottom:6px;border:1px solid #d7dade;">
            🔍 이름, 학교·학년 또는 연락처 검색...
          </div>
          <div class="seg-wrap">
            <div class="seg-btn active">재원생 (12)</div>
            <div class="seg-btn">휴회생 (2)</div>
            <div class="seg-btn">전체 (14)</div>
          </div>
        </div>

        <div style="display:flex;flex-direction:column;gap:9px;">
          <div class="callout-box card" style="padding:11px 12px;">
            <span class="badge-num" style="top:-9px;left:-8px;">2</span>
            <div style="display:flex;justify-content:space-between;align-items:flex-start;">
              <div>
                <div style="display:flex;align-items:center;gap:6px;">
                  <span style="font-size:14px;font-weight:800;">김민준</span>
                  <span class="pill" style="background:#ecfdf5;color:#059669;">1차 수강중</span>
                </div>
                <div style="font-size:11px;color:#44474e;margin-top:4px;">초등 6학년 · 수학 · 정규: 월/수 14:00</div>
                <div style="font-size:10.5px;color:#64748b;margin-top:2px;">최초 시작일 2026-03-02 · 연락처 010-1234-5678</div>
              </div>
              <div style="position:relative;padding:4px 8px;border-radius:8px;border:2px dashed #ea580c;font-weight:800;color:#44474e;font-size:15px;">
                <span class="badge-num" style="top:-10px;left:-10px;width:19px;height:19px;font-size:11px;">3</span>
                ⋮
              </div>
            </div>
          </div>

          <div class="card" style="padding:11px 12px;">
            <div style="display:flex;justify-content:space-between;align-items:center;">
              <div>
                <div style="display:flex;align-items:center;gap:6px;">
                  <span style="font-size:14px;font-weight:800;">이서연</span>
                  <span class="pill" style="background:#ecfdf5;color:#059669;">2차 재수강</span>
                </div>
                <div style="font-size:11px;color:#44474e;margin-top:4px;">중등 2학년 · 영어 · 정규: 월/수 16:00</div>
                <div style="font-size:10.5px;color:#64748b;margin-top:2px;">2차 시작일 2026-09-01 · 연락처 010-2345-6789</div>
              </div>
              <span style="color:#64748b;font-size:15px;font-weight:800;">⋮</span>
            </div>
          </div>

          <div class="card" style="padding:11px 12px;opacity:0.88;">
            <div style="display:flex;justify-content:space-between;align-items:center;">
              <div>
                <div style="display:flex;align-items:center;gap:6px;">
                  <span style="font-size:14px;font-weight:800;">한지민</span>
                  <span class="pill" style="background:#fee2e2;color:#be123c;">휴회</span>
                </div>
                <div style="font-size:11px;color:#44474e;margin-top:4px;">휴회 (2026-11-15~) · 시험 기간 휴식</div>
              </div>
              <span style="color:#64748b;font-size:15px;font-weight:800;">⋮</span>
            </div>
          </div>
        </div>
      `,
    }),
  },
  {
    filename: 'guide-5-export.png',
    render: () => renderPhoneShell({
      headerTitle: '주간 시간표',
      headerActionHtml: '<span class="pill" style="background:#4a7c92;color:#ffffff;">⬇ 보고서 내보내기</span>',
      activeTab: 'weekly',
      bodyHtml: `
        <div class="seg-wrap">
          <div class="seg-btn active">주간 전체 표</div>
          <div class="seg-btn">요일별 타임라인</div>
        </div>
        <div class="card" style="padding:10px;opacity:0.65;">
          <div style="font-size:12px;font-weight:800;margin-bottom:6px;">2026년 12월 1주차 타임테이블</div>
          <div style="display:grid;grid-template-columns:40px repeat(4,1fr);gap:4px;font-size:9px;text-align:center;">
            <div style="background:#e2e8f0;padding:4px;border-radius:4px;font-weight:700;">시간</div>
            <div style="background:#e2e8f0;padding:4px;border-radius:4px;font-weight:700;">월</div>
            <div style="background:#e2e8f0;padding:4px;border-radius:4px;font-weight:700;">화</div>
            <div style="background:#4a7c92;color:#ffffff;padding:4px;border-radius:4px;font-weight:700;">수</div>
            <div style="background:#e2e8f0;padding:4px;border-radius:4px;font-weight:700;">목</div>
            <div style="background:#f1f5f9;padding:8px 2px;border-radius:4px;">14:00</div>
            <div style="background:#e0f2f1;padding:8px 2px;border-radius:4px;">김민준</div>
            <div style="background:#f8fafc;padding:8px 2px;border-radius:4px;">+</div>
            <div style="background:#e0f2f1;padding:8px 2px;border-radius:4px;">김민준</div>
            <div style="background:#fef3c7;padding:8px 2px;border-radius:4px;">박지우</div>
          </div>
        </div>
      `,
      overlayHtml: `
        <div style="position:absolute;inset:0;background:rgba(15,23,42,0.52);display:flex;flex-direction:column;justify-content:flex-end;z-index:20;">
          <div style="background:#ffffff;border-radius:18px 18px 0 0;padding:16px 14px 20px;display:flex;flex-direction:column;gap:9px;">
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:2px;">
              <div>
                <div style="font-size:14.5px;font-weight:800;">주간 업무 보고서 출력 및 내보내기</div>
                <div style="font-size:10.5px;color:#64748b;margin-top:2px;">2026년 12월 1주차 (11/30 ~ 12/06)</div>
              </div>
              <span style="font-size:15px;color:#64748b;">✕</span>
            </div>

            ${[
    {
      num: '1',
      icon: '🖨',
      bg: '#e0f2f1',
      color: '#4a7c92',
      title: '프린터로 인쇄 (A4 세로 양식)',
      sub: 'Wi-Fi 무선 프린터 또는 시스템 인쇄 화면 열기',
    },
    {
      num: '2',
      icon: 'PDF',
      bg: '#e0f2fe',
      color: '#0284c7',
      title: 'PDF 파일 공유 (카톡 / 이메일)',
      sub: '카카오톡, 메신저 등으로 고화질 A4 PDF 전송',
    },
    {
      num: '3',
      icon: 'W',
      bg: '#e0f2fe',
      color: '#075985',
      title: '구글 문서 / 워드 (.docx) 파일 공유',
      sub: '구글 드라이브, 워드에서 바로 수정·편집 가능',
    },
    {
      num: '4',
      icon: 'ㅎ',
      bg: '#fef3c7',
      color: '#d97706',
      title: '한글 문서 (.hwpx) 파일 공유',
      sub: '한컴오피스 한글 / 한컴독스 표준 OWPML 파일 생성',
    },
  ].map((item) => `
              <div class="callout-box card" style="padding:9px 11px;display:flex;align-items:center;gap:10px;">
                <span class="badge-num" style="top:-8px;left:-8px;">${item.num}</span>
                <div style="width:34px;height:34px;border-radius:9px;background:${item.bg};color:${item.color};display:flex;align-items:center;justify-content:center;font-weight:800;font-size:14px;">${item.icon}</div>
                <div style="flex:1;">
                  <div style="font-size:12.5px;font-weight:800;">${item.title}</div>
                  <div style="font-size:10px;color:#64748b;margin-top:2px;">${item.sub}</div>
                </div>
                <span style="color:#94a3b8;">›</span>
              </div>
            `).join('')}
          </div>
        </div>
      `,
    }),
  },
  {
    filename: 'guide-6-settings.png',
    render: () => renderPhoneShell({
      headerTitle: '앱 설정',
      activeTab: 'settings',
      bodyHtml: `
        <div class="callout-box" style="padding:3px;">
          <span class="badge-num" style="top:-9px;left:-8px;">1</span>
          <div class="seg-wrap">
            <div class="seg-btn active">계정 및 백업</div>
            <div class="seg-btn">화면 테마</div>
          </div>
        </div>

        <div class="callout-box card" style="padding:11px 12px;">
          <span class="badge-num" style="top:-9px;right:-8px;">2</span>
          <div style="font-size:13px;font-weight:800;margin-bottom:6px;">☁ 구글 드라이브 클라우드 백업</div>
          <div style="background:#f7fafd;border:1px solid #d7dade;border-radius:8px;padding:7px 10px;font-size:11px;margin-bottom:8px;">
            연결됨: <b>teacher@gmail.com</b> · 최근 백업: 오늘 09:10
          </div>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">
            <div style="background:#4a7c92;color:#ffffff;border-radius:8px;padding:9px;text-align:center;font-size:11px;font-weight:800;">⬆ 드라이브 백업</div>
            <div style="background:#059669;color:#ffffff;border-radius:8px;padding:9px;text-align:center;font-size:11px;font-weight:800;">⬇ 드라이브 복원</div>
          </div>
        </div>

        <div class="callout-box card" style="padding:11px 12px;">
          <span class="badge-num" style="top:-9px;left:-8px;">3</span>
          <div style="font-size:13px;font-weight:800;margin-bottom:7px;">🎨 화면 테마 & 다크 모드</div>
          <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin-bottom:9px;">
            <div style="border:1.5px solid #4a7c92;background:#e0f2f1;color:#004d40;border-radius:8px;padding:6px;text-align:center;font-size:10.5px;font-weight:800;">시스템 설정</div>
            <div style="border:1px solid #d7dade;background:#ffffff;border-radius:8px;padding:6px;text-align:center;font-size:10.5px;font-weight:700;">☀ 라이트</div>
            <div style="border:1px solid #334155;background:#0f172a;color:#f1f5f9;border-radius:8px;padding:6px;text-align:center;font-size:10.5px;font-weight:700;">🌙 다크</div>
          </div>
          <div style="font-size:10.5px;color:#44474e;margin-bottom:5px;font-weight:700;">5대 색상 프리셋 조합</div>
          <div style="display:flex;justify-content:space-between;align-items:center;">
            ${[
    { name: '슬레이트', color: '#4a7c92', active: true },
    { name: '오션', color: '#0284c7', active: false },
    { name: '세이지', color: '#0d9488', active: false },
    { name: '라벤더', color: '#7c3aed', active: false },
    { name: '선셋', color: '#ea580c', active: false },
  ].map((preset) => `
              <div style="display:flex;flex-direction:column;align-items:center;gap:3px;">
                <div style="width:26px;height:26px;border-radius:13px;background:${preset.color};${preset.active ? 'outline:2px solid #1a1c1e;outline-offset:2px;' : ''}"></div>
                <span style="font-size:9.5px;font-weight:${preset.active ? '800' : '600'};">${preset.name}</span>
              </div>
            `).join('')}
          </div>
        </div>
      `,
    }),
  },
];

function generateAllScreenshots() {
  const browser = findBrowserBinary();
  fs.mkdirSync(OUTPUT_DIR, { recursive: true });
  const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), 'mydiary-guide-'));

  try {
    SCREENS.forEach((screen) => {
      const htmlPath = path.join(tempDir, `${screen.filename}.html`);
      const outPath = path.join(OUTPUT_DIR, screen.filename);
      fs.writeFileSync(htmlPath, screen.render(), 'utf8');

      const fileUrl = `file:///${htmlPath.replace(/\\/g, '/')}`;
      execFileSync(
        browser,
        [
          '--headless=new',
          '--disable-gpu',
          '--hide-scrollbars',
          '--force-device-scale-factor=2',
          '--window-size=440,680',
          `--screenshot=${outPath}`,
          fileUrl,
        ],
        { stdio: 'pipe' }
      );
      console.log(`Generated ${path.relative(PROJECT_ROOT, outPath)}`);
    });
  } finally {
    fs.rmSync(tempDir, { recursive: true, force: true });
  }
}

generateAllScreenshots();
