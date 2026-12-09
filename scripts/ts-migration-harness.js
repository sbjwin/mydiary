/* eslint-env node */
/**
 * MyDiary TypeScript 단계적 전환 자동화 하네스 (5개 PR / 42개 대상 파일)
 * 기준 계획서: docs/typescript-migration-plan.md (옵션 A + 방식 2)
 *
 * 사용법:
 *   npm run ts:status
 *   npm run ts:start -- pr1 [--exec]
 *   npm run ts:check -- [pr1..pr5|all] [--strict-files]
 */

const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const PROJECT_ROOT = path.resolve(__dirname, '..');

const colors = {
  reset: '\x1b[0m',
  bold: '\x1b[1m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  red: '\x1b[31m',
  cyan: '\x1b[36m',
  gray: '\x1b[90m',
};

const MIGRATION_PRS = [
  {
    id: 'pr1',
    branch: 'feat/ts-phase0-1-foundation',
    title: 'Phase 0+1: 타입 기반 및 유틸·훅·테마',
    requiredSupportFiles: [
      'src/types/models.ts',
      'src/types/navigation.ts',
      'src/types/theme.ts',
      'src/types/index.ts',
    ],
    files: [
      { base: 'src/utils/dateUtils', targetExt: '.ts' },
      { base: 'src/utils/stringUtils', targetExt: '.ts' },
      { base: 'src/utils/haptics', targetExt: '.ts' },
      { base: 'src/hooks/useKeyboardHeight', targetExt: '.ts' },
      { base: 'src/hooks/useResponsiveLayout', targetExt: '.ts' },
      { base: 'src/theme', targetExt: '.ts' },
      { base: 'src/context/ThemeContext', targetExt: '.tsx' },
    ],
  },
  {
    id: 'pr2',
    branch: 'feat/ts-phase2-core',
    title: 'Phase 2: Database 및 4대 핵심 서비스',
    requiredSupportFiles: [],
    files: [
      { base: 'src/database/Database', targetExt: '.ts' },
      { base: 'src/services/GoogleDriveService', targetExt: '.ts' },
      { base: 'src/services/PrintService', targetExt: '.ts' },
      { base: 'src/services/DocxExportService', targetExt: '.ts' },
      { base: 'src/services/HwpxExportService', targetExt: '.ts' },
    ],
  },
  {
    id: 'pr3',
    branch: 'feat/ts-phase3-components',
    title: 'Phase 3: 공용 7개 및 모달 7개 컴포넌트',
    requiredSupportFiles: [],
    files: [
      { base: 'src/components/ActionMenuItem', targetExt: '.tsx' },
      { base: 'src/components/ConfirmModal', targetExt: '.tsx' },
      { base: 'src/components/FloatingActionButton', targetExt: '.tsx' },
      { base: 'src/components/SegmentedControl', targetExt: '.tsx' },
      { base: 'src/components/Separator', targetExt: '.tsx' },
      { base: 'src/components/StatusBadge', targetExt: '.tsx' },
      { base: 'src/components/ToastProvider', targetExt: '.tsx' },
      { base: 'src/components/modals/CallManageModal', targetExt: '.tsx' },
      { base: 'src/components/modals/RecordPrintModal', targetExt: '.tsx' },
      { base: 'src/components/modals/ScheduleEditModal', targetExt: '.tsx' },
      { base: 'src/components/modals/StudentPickerModal', targetExt: '.tsx' },
      { base: 'src/components/modals/StudentStatusModal', targetExt: '.tsx' },
      { base: 'src/components/modals/TimePickerModal', targetExt: '.tsx' },
      { base: 'src/components/modals/WeeklyExportModal', targetExt: '.tsx' },
    ],
  },
  {
    id: 'pr4',
    branch: 'feat/ts-phase4a-screens',
    title: 'Phase 4 전반: 소·중형 6개 화면 및 App.tsx',
    requiredSupportFiles: [],
    files: [
      { base: 'src/screens/HelpScreen', targetExt: '.tsx' },
      { base: 'src/screens/StudentListScreen', targetExt: '.tsx' },
      { base: 'src/screens/SettingsScreen', targetExt: '.tsx' },
      { base: 'src/screens/CalendarScreen', targetExt: '.tsx' },
      { base: 'src/screens/ClassRecordScreen', targetExt: '.tsx' },
      { base: 'src/screens/HomeScreen', targetExt: '.tsx' },
      { base: 'App', targetExt: '.tsx' },
    ],
  },
  {
    id: 'pr5',
    branch: 'feat/ts-phase4b-final',
    title: 'Phase 4 후반 + Phase 5~6: 대형 화면 2개·테스트 7개·CI/문서',
    requiredSupportFiles: [],
    files: [
      { base: 'src/screens/StudentDetailScreen', targetExt: '.tsx' },
      { base: 'src/screens/WeeklyPlanScreen', targetExt: '.tsx' },
      { base: '__tests__/Components.test', targetExt: '.tsx' },
      { base: '__tests__/HelpScreen.test', targetExt: '.tsx' },
      { base: '__tests__/DatabaseTerms.test', targetExt: '.ts' },
      { base: '__tests__/HwpxExportService.test', targetExt: '.ts' },
      { base: '__tests__/Theme.test', targetExt: '.tsx' },
      { base: '__tests__/Utils.test', targetExt: '.ts' },
      { base: '__tests__/WeeklyPlanIndependence.test', targetExt: '.ts' },
    ],
  },
];

function existsRel(relPath) {
  return fs.existsSync(path.join(PROJECT_ROOT, relPath));
}

function inspectFileState(entry) {
  const jsRel = `${entry.base}.js`;
  const jsxRel = `${entry.base}.jsx`;
  const targetRel = `${entry.base}${entry.targetExt}`;
  const hasJs = existsRel(jsRel) || existsRel(jsxRel);
  const hasTs = existsRel(targetRel);

  return {
    base: entry.base,
    jsRel: existsRel(jsxRel) ? jsxRel : jsRel,
    targetRel,
    hasJs,
    hasTs,
    duplicate: hasJs && hasTs,
  };
}

function evaluatePr(pr) {
  const fileStates = pr.files.map(inspectFileState);
  const supportStates = pr.requiredSupportFiles.map((rel) => ({
    rel,
    exists: existsRel(rel),
  }));
  const convertedCount = fileStates.filter((s) => s.hasTs && !s.duplicate).length;
  const duplicates = fileStates.filter((s) => s.duplicate);
  const missingFiles = fileStates.filter((s) => !s.hasTs);
  const missingSupport = supportStates.filter((s) => !s.exists);
  const complete =
    convertedCount === fileStates.length &&
    duplicates.length === 0 &&
    missingSupport.length === 0;

  return {
    pr,
    fileStates,
    supportStates,
    convertedCount,
    totalCount: fileStates.length,
    duplicates,
    missingFiles,
    missingSupport,
    complete,
  };
}

function findRuntimeTsSyntaxViolations(relPath) {
  const fullPath = path.join(PROJECT_ROOT, relPath);
  if (!fs.existsSync(fullPath)) {
    return [];
  }

  const lines = fs.readFileSync(fullPath, 'utf8').split(/\r?\n/);
  const violations = [];
  let inBlockComment = false;

  lines.forEach((line, idx) => {
    const trimmed = line.trim();
    if (inBlockComment) {
      if (trimmed.includes('*/')) {
        inBlockComment = false;
      }
      return;
    }
    if (trimmed.startsWith('/*')) {
      if (!trimmed.includes('*/')) {
        inBlockComment = true;
      }
      return;
    }
    if (trimmed.startsWith('//') || trimmed.startsWith('*')) {
      return;
    }
    if (/^(export\s+)?(const\s+)?enum\s+\w+/.test(trimmed)) {
      violations.push({ line: idx + 1, kind: 'enum', text: trimmed });
    } else if (/^(export\s+)?namespace\s+\w+/.test(trimmed)) {
      violations.push({ line: idx + 1, kind: 'namespace', text: trimmed });
    }
  });

  return violations;
}

function printStatus() {
  console.log(`${colors.bold}${colors.cyan}============================================================${colors.reset}`);
  console.log(`${colors.bold}${colors.cyan}   🔷 MyDiary TypeScript 단계적 전환 하네스 (5개 PR / 42개)  ${colors.reset}`);
  console.log(`${colors.bold}${colors.cyan}============================================================${colors.reset}\n`);

  let totalConverted = 0;
  let totalFiles = 0;
  let nextPending = null;

  MIGRATION_PRS.forEach((pr) => {
    const ev = evaluatePr(pr);
    totalConverted += ev.convertedCount;
    totalFiles += ev.totalCount;

    if (!ev.complete && !nextPending) {
      nextPending = ev;
    }

    const ratio = `${ev.convertedCount}/${ev.totalCount}`;
    const icon = ev.complete
      ? `${colors.green}✔ 완료${colors.reset}`
      : ev.convertedCount > 0
      ? `${colors.yellow}◐ 진행${colors.reset}`
      : `${colors.gray}○ 대기${colors.reset}`;

    console.log(`${icon}  [${pr.id.toUpperCase()}] ${colors.bold}${pr.title}${colors.reset} (${ratio})`);
    console.log(`       브랜치: ${colors.cyan}${pr.branch}${colors.reset}`);

    if (pr.requiredSupportFiles.length > 0) {
      const supportOk = ev.supportStates.filter((s) => s.exists).length;
      console.log(`       타입 기반 파일(src/types/*): ${supportOk}/${pr.requiredSupportFiles.length}`);
    }
    if (ev.duplicates.length > 0) {
      console.log(
        `       ${colors.red}⚠ 중복 공존(.js + .ts/tsx): ${ev.duplicates.map((d) => d.targetRel).join(', ')}${colors.reset}`
      );
    }
  });

  const pct = totalFiles > 0 ? ((totalConverted / totalFiles) * 100).toFixed(1) : '0.0';
  console.log(`\n${colors.bold}전체 진척도:${colors.reset} ${totalConverted} / ${totalFiles} 파일 (${pct}%)`);

  if (nextPending) {
    console.log(`\n${colors.bold}▶ 다음 권장 작업:${colors.reset} ${nextPending.pr.id.toUpperCase()} (${nextPending.pr.branch})`);
    console.log(`  대상 확인: ${colors.cyan}cmd /c "npm run ts:start -- ${nextPending.pr.id}"${colors.reset}`);
    console.log(`  브랜치 시작: ${colors.cyan}cmd /c "git checkout main && git pull && git checkout -b ${nextPending.pr.branch}"${colors.reset}\n`);
  } else {
    console.log(`\n${colors.green}${colors.bold}🎉 전체 42개 대상 파일의 TypeScript 전환이 완료되었습니다!${colors.reset}\n`);
  }
}

function runCheck(targetArg, strictFiles) {
  const selected =
    !targetArg || targetArg === 'all'
      ? MIGRATION_PRS
      : MIGRATION_PRS.filter((p) => p.id === targetArg.toLowerCase());

  if (selected.length === 0) {
    console.error(`${colors.red}❌ 알 수 없는 PR ID: "${targetArg}". (pr1 ~ pr5 또는 all 사용)${colors.reset}`);
    process.exit(1);
  }

  console.log(`${colors.bold}${colors.cyan}[TS 하네스 검증]${colors.reset} 대상: ${selected.map((p) => p.id).join(', ')} (strictFiles=${strictFiles})\n`);

  let hasError = false;

  selected.forEach((pr) => {
    const ev = evaluatePr(pr);

    if (ev.duplicates.length > 0) {
      hasError = true;
      ev.duplicates.forEach((d) => {
        console.error(`${colors.red}✖ 중복 파일 공존:${colors.reset} ${d.jsRel} 와 ${d.targetRel} 가 동시에 존재합니다.`);
      });
    }

    if (strictFiles) {
      ev.missingSupport.forEach((s) => {
        hasError = true;
        console.error(`${colors.red}✖ 필수 타입 파일 누락 (${pr.id}):${colors.reset} ${s.rel}`);
      });
      ev.missingFiles.forEach((m) => {
        hasError = true;
        console.error(`${colors.red}✖ 미전환 파일 (${pr.id}):${colors.reset} ${m.jsRel} -> ${m.targetRel}`);
      });
    }

    ev.fileStates
      .filter((s) => s.hasTs)
      .forEach((s) => {
        const violations = findRuntimeTsSyntaxViolations(s.targetRel);
        if (violations.length > 0) {
          hasError = true;
          violations.forEach((v) => {
            console.error(
              `${colors.red}✖ 번들 +0 B 규칙 위반 (${v.kind} 금지):${colors.reset} ${s.targetRel}:${v.line} -> ${v.text}`
            );
          });
        }
      });
  });

  if (hasError) {
    console.error(`\n${colors.red}❌ 정적 가드 검증에 실패했습니다. 위 항목을 먼저 해결하십시오.${colors.reset}`);
    process.exit(1);
  }

  console.log(`${colors.green}✔ 확장자·중복·번들 +0 B 문법(enum/namespace 금지) 가드 통과${colors.reset}`);
  console.log(`${colors.bold}▶ npx tsc --noEmit 실행 중...${colors.reset}`);

  try {
    execSync('npx tsc --noEmit', { cwd: PROJECT_ROOT, stdio: 'inherit' });
    console.log(`${colors.green}✔ TypeScript 타입 체크 통과 (0 errors)${colors.reset}\n`);
  } catch (err) {
    console.error(`\n${colors.red}❌ TypeScript 타입 체크 실패${colors.reset}`);
    process.exit(1);
  }
}

function runStart(targetArg, shouldExec) {
  const pr = MIGRATION_PRS.find((p) => p.id === (targetArg || '').toLowerCase());
  if (!pr) {
    console.error(`${colors.red}❌ 유효한 PR ID를 지정하십시오: pr1, pr2, pr3, pr4, pr5${colors.reset}`);
    process.exit(1);
  }

  const ev = evaluatePr(pr);
  console.log(`${colors.bold}${colors.cyan}============================================================${colors.reset}`);
  console.log(`${colors.bold}   🚀 ${pr.id.toUpperCase()}: ${pr.title}${colors.reset}`);
  console.log(`${colors.bold}${colors.cyan}============================================================${colors.reset}`);
  console.log(`브랜치명: ${colors.cyan}${pr.branch}${colors.reset}`);
  console.log(`진행 상태: ${ev.convertedCount}/${ev.totalCount} 변환 완료\n`);

  if (pr.requiredSupportFiles.length > 0) {
    console.log(`${colors.bold}[선행 생성 파일]${colors.reset}`);
    ev.supportStates.forEach((s) => {
      const mark = s.exists ? `${colors.green}✔${colors.reset}` : `${colors.gray}○${colors.reset}`;
      console.log(`  ${mark} ${s.rel}`);
    });
    console.log('');
  }

  console.log(`${colors.bold}[전환 대상 파일 (${ev.totalCount}개)]${colors.reset}`);
  ev.fileStates.forEach((s) => {
    const mark = s.duplicate
      ? `${colors.red}⚠ 중복${colors.reset}`
      : s.hasTs
      ? `${colors.green}✔ 완료${colors.reset}`
      : `${colors.gray}○ 대기${colors.reset}`;
    console.log(`  ${mark} ${s.jsRel}  ->  ${s.targetRel}`);
  });

  console.log(`\n${colors.bold}[토큰 절감 & 무결성 규칙]${colors.reset}`);
  console.log('  1. 전체 덮어쓰기 금지: git mv 로 확장자 변경 후 타입·Props 구간만 부분 수정');
  console.log('  2. enum / namespace 사용 금지 (type / interface / as const 만 허용 -> 번들 +0 B)');
  console.log(`  3. PR 마감 시 검증: cmd /c "npm run ts:check -- ${pr.id} --strict-files" && cmd /c "npm run gate"`);

  if (!shouldExec) {
    console.log(`\n${colors.bold}[브랜치 분기 명령어]${colors.reset}`);
    console.log(`  cmd /c "git checkout main && git pull && git checkout -b ${pr.branch}"`);
    console.log(`  (바로 분기하려면: cmd /c "npm run ts:start -- ${pr.id} --exec")\n`);
    return;
  }

  const dirty = execSync('git status --porcelain', { cwd: PROJECT_ROOT, encoding: 'utf8' }).trim();
  if (dirty) {
    console.error(`\n${colors.red}❌ 커밋되지 않은 변경 사항이 있어 자동 브랜치 분기를 중단합니다.${colors.reset}`);
    process.exit(1);
  }

  const existingBranch = execSync(`git branch --list "${pr.branch}"`, {
    cwd: PROJECT_ROOT,
    encoding: 'utf8',
  }).trim();

  if (existingBranch) {
    execSync(`git checkout ${pr.branch}`, { cwd: PROJECT_ROOT, stdio: 'inherit' });
  } else {
    execSync(`git checkout -b ${pr.branch}`, { cwd: PROJECT_ROOT, stdio: 'inherit' });
  }
}

function main() {
  const args = process.argv.slice(2);
  const subcommand = (args[0] || 'status').toLowerCase();
  const rest = args.slice(1);
  const flags = new Set(rest.filter((a) => a.startsWith('--')));
  const positional = rest.filter((a) => !a.startsWith('--'));

  if (subcommand === 'status') {
    printStatus();
  } else if (subcommand === 'check') {
    runCheck(positional[0] || 'all', flags.has('--strict-files'));
  } else if (subcommand === 'start') {
    runStart(positional[0], flags.has('--exec'));
  } else {
    console.error(`${colors.red}❌ 알 수 없는 명령: "${subcommand}" (status | start | check)${colors.reset}`);
    process.exit(1);
  }
}

main();
