import React, { useState, useMemo, useRef, type ComponentProps } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Linking,
  Image,
  Modal,
  type ImageSourcePropType,
  type LayoutChangeEvent,
} from 'react-native';
import { Feather, MaterialCommunityIcons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../context/ThemeContext';
import SegmentedControl from '../components/SegmentedControl';
import useResponsiveLayout from '../hooks/useResponsiveLayout';
import { triggerSelection } from '../utils/haptics';
import type { AppTheme } from '../types/theme';

import packageJson from '../../package.json';

type HelpTab = 'guide' | 'about' | 'faq';
type GuideId = 'home' | 'weekly' | 'calendar' | 'students' | 'print' | 'settings';
type FeatherIconName = ComponentProps<typeof Feather>['name'];

interface GuideStep {
  num: string;
  label: string;
  detail: string;
}

interface GuideItem {
  id: GuideId;
  shortLabel: string;
  icon: FeatherIconName;
  title: string;
  desc: string;
  steps: GuideStep[];
  tips: string[];
}

const GUIDE_IMAGES: Record<GuideId, ImageSourcePropType> = {
  home: require('../../assets/guide/guide-1-home.png'),
  weekly: require('../../assets/guide/guide-2-weekly.png'),
  calendar: require('../../assets/guide/guide-3-calendar.png'),
  students: require('../../assets/guide/guide-4-students.png'),
  print: require('../../assets/guide/guide-5-export.png'),
  settings: require('../../assets/guide/guide-6-settings.png'),
};

export default function HelpScreen() {
  const { theme } = useTheme();
  const insets = useSafeAreaInsets();
  const { isTablet, contentMaxWidth, height: windowHeight } = useResponsiveLayout();
  const styles = useMemo(() => createStyles(theme, isTablet, windowHeight), [theme, isTablet, windowHeight]);

  const [activeTab, setActiveTab] = useState<HelpTab>('guide'); // 'guide' | 'about' | 'faq'
  const [selectedGuide, setSelectedGuide] = useState<GuideItem | null>(null);
  const [activeJumpId, setActiveJumpId] = useState<GuideId>('home');

  const scrollViewRef = useRef<ScrollView | null>(null);
  const sectionYRef = useRef<Partial<Record<GuideId, number>>>({});

  const appGuides: GuideItem[] = [
    {
      id: 'home',
      shortLabel: '1. 홈',
      icon: 'home',
      title: '1. 홈 대시보드',
      desc: '오늘 예정된 수업 일정과 총 수강생 현황을 한눈에 파악하고, 자주 사용하는 기능으로 빠르게 이동할 수 있습니다.',
      steps: [
        { num: '1', label: '오늘 수업 진행률', detail: '오늘 예정된 수업 중 일지 작성 완료 건수와 진행률(%)을 실시간으로 확인합니다.' },
        { num: '2', label: '수강생·보고서 바로가기', detail: '재원/휴회 학생 현황 조회나 이번 주 보고서 내보내기 화면으로 바로 이동합니다.' },
        { num: '3', label: '오늘의 방문 수업 카드', detail: '수업 카드를 터치하면 해당 학생과 시간 정보로 수업 일지를 즉시 작성합니다.' },
        { num: '4', label: '빠른 실행 버튼', detail: '일지 바로 작성 또는 새 학생 등록 화면을 원클릭으로 엽니다.' },
      ],
      tips: [
        '오늘의 일정 카드를 터치하면 해당 수업의 상세 일지 기록으로 바로 이동합니다.',
        '상단 요약 카드 및 빠른 실행 버튼으로 오늘 수업 일지 작성, 새 학생 등록, 이번 주 보고서 내보내기를 원클릭으로 실행할 수 있습니다.',
      ],
    },
    {
      id: 'weekly',
      shortLabel: '2. 시간표',
      icon: 'calendar',
      title: '2. 주간 시간표 & 업무 보고서 (한글 .hwpx / 워드 .docx / PDF)',
      desc: '1주일간의 방문 수업 계획을 타임테이블 표로 작성하고, 표준 한글 문서(.hwpx), 구글 문서 / MS 워드(.docx) 및 정규 A4 주간 업무 보고서 PDF로 자유롭게 내보내고 공유합니다.',
      steps: [
        { num: '1', label: '보기 방식 전환', detail: '전체 요일을 보는 [주간 전체 표]와 오늘 중심의 [요일별 타임라인]을 전환합니다.' },
        { num: '2', label: '주차 이동 & 이번 주 복귀', detail: '좌우 화살표로 주차를 옮기고, [이번 주로] 배지로 현재 주로 즉시 돌아옵니다.' },
        { num: '3', label: '시간표 셀 터치 추가·편집', detail: '빈 칸의 "+"로 새 수업을 등록하거나, 기존 학생 카드를 눌러 시간·메모(⇒이번주만 등)를 수정합니다.' },
        { num: '4', label: '보고서 내보내기', detail: '우측 상단 버튼으로 인쇄, PDF, 워드(.docx), 한글(.hwpx) 메뉴를 엽니다.' },
      ],
      tips: [
        '시간표에는 현재 활동 중인 "재원생"의 수업만 표기되어 스케줄 관리가 더욱 명확해집니다.',
        '주간 전체 표에서 원하는 요일과 시간대 칸(빈 칸의 "+" 또는 수업 카드)을 터치하면 그날의 수업 예정 시간표를 즉시 작성하거나 편집할 수 있습니다.',
        '타임라인 뷰 진입 시 오늘 요일이 자동으로 선택·강조되며, 주간 전체 표에서도 오늘 요일을 한눈에 구분할 수 있습니다.',
        '주간 전체 표의 동일 시간대에 2명 이상의 학생이 배정된 경우, 각 학생 카드를 개별 터치하여 즉시 해당 일정을 수정할 수 있습니다.',
        '학생 등록 시 "정규 수업 일정"을 지정해 두면 매주 주간 시간표가 자동 완성됩니다.',
      ],
    },
    {
      id: 'calendar',
      shortLabel: '3. 일지',
      icon: 'book-open',
      title: '3. 달력 & 수업 일지 관리',
      desc: '월별 달력을 통해 날짜별 수업 일정을 확인하고, 새로운 수업 기록을 손쉽게 작성하거나 편집할 수 있습니다.',
      steps: [
        { num: '1', label: '날짜별 일지 점 표시', detail: '수업 일지가 기록된 날짜에 점이 표시되며, 날짜를 터치하면 해당 일의 목록이 열립니다.' },
        { num: '2', label: '수업 일지 상세 카드', detail: '학생명·시간·과목과 수업 내용·과제 메모를 확인하고, 터치하여 내용을 수정합니다.' },
        { num: '3', label: '새 일지 추가 (+)', detail: '우측 하단 "+" 버튼을 눌러 선택한 날짜에 새 수업 일지를 빠르게 등록합니다.' },
      ],
      tips: [
        '원하는 날짜를 선택한 뒤 하단의 "+" 버튼을 눌러 수업 일지를 등록합니다.',
        '수강 학생, 수업 시간, 수업 과목, 수업 내용 및 과제/메모를 체계적으로 기록할 수 있습니다.',
        '하단 탭의 [주간시간표]를 통해 주간 계획 화면으로 바로 전환할 수 있습니다.',
      ],
    },
    {
      id: 'students',
      shortLabel: '4. 학생',
      icon: 'users',
      title: '4. 학생 관리 & 수강 차수 이력',
      desc: '수강생들의 기본 정보(연락처, 수강 과정, 정규 수업 시간 등)를 관리하고, 재원생/휴회생 구분 및 수강 차수(Terms) 이력을 체계적으로 관리합니다.',
      steps: [
        { num: '1', label: '검색 & 상태 필터', detail: '이름·학교·연락처로 즉시 검색하고 [재원생] / [휴회생] / [전체] 탭으로 구분 조회합니다.' },
        { num: '2', label: '수강 차수 & 정규 시간', detail: '학생 카드에서 현재 수강 차수(1차, 2차...), 시작일, 정규 수업 요일/시간을 한눈에 확인합니다.' },
        { num: '3', label: '더보기 (⋮) 빠른 관리', detail: '카드 우측 ⋮ 메뉴에서 휴회 처리, 재수강 시작, 학부모 전화 걸기를 바로 실행합니다.' },
      ],
      tips: [
        '상단 [재원생] / [휴회생] / [전체] 필터 탭으로 수강생을 한눈에 구분하여 조회할 수 있습니다.',
        '학생 카드 메뉴에서 [휴회 처리]를 통해 일시 정지하거나, [재수강 시작]으로 새로운 수강 차수(2차, 3차...)를 시작할 수 있습니다.',
        '학생 상세 화면에서 "정규 수업 일정 (요일 및 시간)"을 등록해 두면 주간 시간표에 매주 자동 배치됩니다.',
        '학생 카드 출력 시 학생의 전체 수강 차수 및 기간 이력이 A4 보고서에 정갈하게 인쇄됩니다.',
      ],
    },
    {
      id: 'print',
      shortLabel: '5. 출력',
      icon: 'printer',
      title: '5. 주간 보고서 / 학생 카드 / 일지 출력 및 공유\n    (한글 hwpx / 워드 docx / PDF / 무선 인쇄)',
      desc: '주간 업무 보고서, 학생 인적사항 카드 및 수업 일지를 A4 양식으로 무선 프린터 인쇄하거나, 한글 문서(.hwpx), 구글 문서(.docx), 고화질 PDF로 카카오톡/메시지 발송할 수 있습니다.',
      steps: [
        { num: '1', label: '프린터로 인쇄 (A4)', detail: 'Wi-Fi 무선 프린터(Android 인쇄 서비스 / iOS AirPrint)로 A4 종이 출력을 실행합니다.' },
        { num: '2', label: 'PDF 파일 공유', detail: '레이아웃이 고정된 고화질 A4 PDF 파일을 카카오톡·문자·이메일로 즉시 전송합니다.' },
        { num: '3', label: '구글 문서 / 워드 (.docx)', detail: 'PC·모바일의 구글 문서 또는 MS Word에서 자유롭게 편집할 수 있는 서식을 공유합니다.' },
        { num: '4', label: '한글 문서 (.hwpx)', detail: '국가 표준 OWPML 기반 한컴오피스 한글(.hwpx) 문서를 생성해 기관 제출용으로 편집합니다.' },
      ],
      tips: [
        '1) 주간시간표 탭: 상단 [보고서 내보내기] 버튼으로 한글 문서(.hwpx), 구글 문서 / MS 워드(.docx), A4 PDF 무선 인쇄 및 고화질 PDF 공유를 원클릭으로 실행합니다.',
        '2) 학생 정보 화면: 상단 헤더 우측 프린터 아이콘으로 학생 인적사항 대장을 즉시 인쇄/공유합니다.',
        '3) 수업일지 화면: 상단 헤더 우측 프린터 아이콘을 눌러 출력 기간(전체, 이번 달, 최근 1/3개월)을 선택한 뒤 학부모님께 카톡/메시지로 보고서를 전송할 수 있습니다.',
      ],
    },
    {
      id: 'settings',
      shortLabel: '6. 백업·테마',
      icon: 'settings',
      title: '6. 데이터 백업 & 화면 테마 · 다크 모드',
      desc: '소중한 수업, 학생, 주간 계획 데이터를 개인 구글 드라이브에 안전하게 보관하고, 다크 모드 및 5대 색상 프리셋으로 앱 디자인을 취향에 맞게 설정할 수 있습니다.',
      steps: [
        { num: '1', label: '설정 서브 탭 전환', detail: '상단 세그먼트에서 [계정 및 백업]과 [화면 테마] 설정을 전환합니다.' },
        { num: '2', label: '구글 드라이브 백업·복원', detail: '본인 구글 계정을 연결해 기기 교체/분실에 대비한 원클릭 백업 및 복원을 실행합니다.' },
        { num: '3', label: '다크 모드 & 5대 색상 테마', detail: '시스템 설정/라이트/다크 모드와 5가지 색상 프리셋을 자유롭게 조합해 즉시 반영합니다.' },
      ],
      tips: [
        '[설정] 탭에서 구글 계정으로 로그인한 뒤 "구글 드라이브에 백업"을 누르면 즉시 저장됩니다.',
        '새 기기에서 동일한 구글 계정으로 로그인 후 "구글 드라이브에서 복원"을 누르면 이전 데이터가 복구됩니다.',
      ],
    },
  ];

  const faqs = [
    {
      q: '수업 일지나 학생 정보를 수정하다가 실수로 뒤로가기를 누르면 내용이 사라지나요?',
      a: '학생 정보 등록·수정 화면에서는 저장하지 않은 변경사항이 있을 때 뒤로가기를 누르면 이탈 방지 확인 창이 나타나 실수로 작성 내용이 사라지는 것을 막아줍니다.',
    },
    {
      q: '수업 시간이나 시작일(입회일) 입력 시 키보드 타이핑 대신 쉽게 선택할 수 있나요?',
      a: '네! 수업 시작 시간은 오전/오후 탭과 빠른 프리셋 버튼이 제공되는 시간 선택 모달(TimePicker)을 통해 간편하게 지정할 수 있으며, 학생 입회일이나 휴회/재수강 일자도 인라인 달력 피커로 터치하여 오타 없이 빠르게 등록할 수 있습니다.',
    },
    {
      q: '앱의 테마 색상(디자인 스타일)을 변경할 수 있나요?',
      a: '네! [설정] 메뉴의 [화면 테마] 탭에서 외관 모드(시스템 설정/라이트/다크)와 클래식 슬레이트, 오션 블루, 포레스트 세이지, 로열 라벤더, 웜 선셋 등 5가지 색상 프리셋을 조합하여 앱 전체에 즉시 적용할 수 있습니다.',
    },
    {
      q: '태블릿이나 대화면 기기에서도 화면을 넓게 사용할 수 있나요?',
      a: '네! v2.7.0부터 가로·세로 회전 및 태블릿 대화면(768dp 이상)에 대응하여 홈 일정, 학생 주소록, 수업 일지 목록이 2열 그리드로 자동 배치되며 주간 전체 표도 화면 폭에 맞춰 넓게 확장됩니다.',
    },
    {
      q: '주간 업무 보고서(한글 hwpx / 워드 docx / PDF)는 어떻게 생성하나요?',
      a: '하단 탭의 [주간시간표] 메뉴로 이동하신 후, 상단 우측의 [보고서 내보내기] 버튼을 누르시면 이번 주차의 A4 주간 업무 보고서를 한글 문서(.hwpx), 구글 문서 / 워드(.docx), 고화질 PDF 공유 또는 Wi-Fi 무선 프린터 인쇄로 즉시 내보낼 수 있습니다.',
    },
    {
      q: '주간 업무 보고서를 한글 문서(.hwpx)나 구글 문서 / 워드(.docx)로 편집할 수 있나요?',
      a: '네, 완벽하게 지원합니다! [주간시간표] 상단의 [보고서 내보내기] 버튼을 누른 후 "한글 문서 (.hwpx) 파일 공유" 또는 "구글 문서 / 워드 (.docx) 파일 공유"를 선택하시면 표준 서식 파일이 생성됩니다. 이를 카카오톡, 이메일, 클라우드로 전송하여 PC나 스마트폰의 한글(한컴오피스), MS Word, 구글 문서에서 자유롭게 수정하고 재가공하실 수 있습니다.',
    },
    {
      q: '주간 전체 표에서 직접 수업 일정을 등록할 수 있나요?',
      a: '네! [주간 전체 표]에서 원하는 요일과 시간대 칸(빈 칸의 "+" 아이콘 또는 기존 수업 카드)을 터치하시면 해당 시간대의 수업 일정 추가/편집 팝업이 바로 열려 즉시 등록 및 수정이 가능합니다.',
    },
    {
      q: '어떤 학생이 이번 주만 시간을 바꿨을 때는 어떻게 하나요?',
      a: '주간시간표 화면에서 해당 학생의 수업 카드를 터치하신 후, [요일]이나 [시작 시간]을 변경하시고 특이사항 메모에 "=> 이번주만", "=> 보강" 등을 선택/입력하여 저장하시면 이번 주 시간표와 보고서에만 즉시 반영됩니다.',
    },
    {
      q: '학생 정보나 수업 일지를 학부모님 카카오톡으로 보낼 수 있나요?',
      a: '네, 가능합니다! 학생 상세 화면이나 수업일지 화면에서 [출력] 버튼을 누른 후 "PDF 파일 공유 (카톡/메시지)"를 선택하시면, 스마트폰 공유 창을 통해 카카오톡, 문자 메시지, 이메일로 깔끔한 A4 양식의 PDF 문서를 즉시 발송하실 수 있습니다.',
    },
    {
      q: '무선 프린터로 종이 인쇄도 가능한가요?',
      a: '네! [출력] 메뉴에서 "프린터로 인쇄 (A4)"를 선택하시면 스마트폰의 기본 인쇄 시스템(Android 인쇄 서비스 / iOS AirPrint)이 열리며, Wi-Fi로 연결된 프린터로 실물 A4 종이 출력이 가능합니다.',
    },
    {
      q: '인터넷 연결 없이도 앱을 사용할 수 있나요?',
      a: '네, 가능합니다! mydiary는 모든 데이터가 기기 내부 로컬 저장소에 안전하게 보관되므로 오프라인 상태에서도 수업 계획 및 일지 작성, 학생 관리가 자유롭습니다. 단, 구글 드라이브 백업/복원 시에만 인터넷 연결이 필요합니다.',
    },
    {
      q: '휴대폰을 바꿨을 때는 어떻게 데이터를 옮기나요?',
      a: '기존 기기의 [설정] 메뉴에서 "구글 드라이브에 백업"을 실행한 후, 새 기기에서 동일한 구글 계정으로 로그인하여 "구글 드라이브에서 복원"을 진행하시면 모든 기록이 그대로 복원됩니다.',
    },
  ];

  const handleJumpToSection = (guideId: GuideId): void => {
    triggerSelection();
    setActiveJumpId(guideId);
    const targetY = sectionYRef.current[guideId];
    if (typeof targetY === 'number' && scrollViewRef.current?.scrollTo) {
      scrollViewRef.current.scrollTo({ y: Math.max(0, targetY - 12), animated: true });
    }
  };

  const handleOpenPreview = (guide: GuideItem): void => {
    triggerSelection();
    setSelectedGuide(guide);
  };

  const scrollContentStyle = useMemo(
    () => [
      styles.scrollContent,
      contentMaxWidth ? { maxWidth: contentMaxWidth, alignSelf: 'center' as const, width: '100%' as const } : null,
    ],
    [styles.scrollContent, contentMaxWidth]
  );

  return (
    <View style={styles.container}>
      {/* 상단 탭 선택 바 */}
      <View style={styles.tabBarWrap}>
        <SegmentedControl
          value={activeTab}
          onChange={setActiveTab}
          options={[
            { value: 'guide', label: '앱 사용법', icon: 'book-open' },
            { value: 'faq', label: 'FAQ & 팁', icon: 'help-circle' },
            { value: 'about', label: '만든 사람', icon: 'user' },
          ]}
        />
      </View>

      <ScrollView ref={scrollViewRef} contentContainerStyle={scrollContentStyle}>
        {/* 1. 앱 사용법 탭 */}
        {activeTab === 'guide' && (
          <View>
            <View style={styles.bannerCard}>
              <MaterialCommunityIcons name="book-open-page-variant" size={28} color={theme.colors.primary} />
              <View style={styles.bannerTextContainer}>
                <Text style={styles.bannerTitle}>mydiary 시각 사용 가이드</Text>
                <Text style={styles.bannerSubtitle}>
                  화면 캡처의 번호(①②③④)와 아래 단계별 설명을 대조하며 기능을 쉽게 익혀보세요. 이미지를 누르면 크게 볼 수 있습니다.
                </Text>
              </View>
            </View>

            {/* 섹션 빠른 점프 칩 바 */}
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.jumpChipsRow}
            >
              {appGuides.map((guide) => {
                const isActive = activeJumpId === guide.id;
                return (
                  <TouchableOpacity
                    key={guide.id}
                    style={[styles.jumpChip, isActive && styles.jumpChipActive]}
                    onPress={() => handleJumpToSection(guide.id)}
                    accessibilityRole="button"
                    accessibilityLabel={`${guide.shortLabel} 사용법으로 이동`}
                  >
                    <Feather
                      name={guide.icon}
                      size={13}
                      color={isActive ? theme.colors.onPrimary : theme.colors.primary}
                    />
                    <Text style={[styles.jumpChipText, isActive && styles.jumpChipTextActive]}>
                      {guide.shortLabel}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </ScrollView>

            {appGuides.map((guide) => (
              <View
                key={guide.id}
                style={styles.card}
                onLayout={(event: LayoutChangeEvent) => {
                  sectionYRef.current[guide.id] = event.nativeEvent.layout.y;
                }}
              >
                <View style={styles.cardHeader}>
                  <View style={styles.iconCircle}>
                    <Feather name={guide.icon} size={18} color={theme.colors.primary} />
                  </View>
                  <Text style={styles.cardTitle}>{guide.title}</Text>
                </View>
                <Text style={styles.cardDesc}>{guide.desc}</Text>

                {/* 시각 화면 캡처 프리뷰 (터치 시 확대 뷰어 오픈) */}
                {GUIDE_IMAGES[guide.id] && (
                  <TouchableOpacity
                    style={styles.previewFrame}
                    activeOpacity={0.9}
                    onPress={() => handleOpenPreview(guide)}
                    accessibilityRole="button"
                    accessibilityLabel={`${guide.title} 화면 캡처 크게 보기`}
                  >
                    <Image
                      source={GUIDE_IMAGES[guide.id]}
                      style={styles.previewImage}
                      resizeMode="contain"
                    />
                    <View style={styles.zoomHintPill}>
                      <Feather name="maximize-2" size={12} color={theme.colors.onPrimary} />
                      <Text style={styles.zoomHintText}>터치하여 크게 보기</Text>
                    </View>
                  </TouchableOpacity>
                )}

                {/* 번호 매칭 단계별 가이드 */}
                {Array.isArray(guide.steps) && guide.steps.length > 0 && (
                  <View style={styles.stepsContainer}>
                    <View style={styles.stepsHeadingRow}>
                      <Feather name="compass" size={14} color={theme.colors.primary} style={styles.tipsHeadingIcon} />
                      <Text style={styles.stepsHeading}>화면 번호별 사용 방법</Text>
                    </View>
                    {guide.steps.map((step) => (
                      <View key={step.num} style={styles.stepItem}>
                        <View style={styles.stepNumBadge}>
                          <Text style={styles.stepNumText}>{step.num}</Text>
                        </View>
                        <View style={styles.stepTextCol}>
                          <Text style={styles.stepLabel}>{step.label}</Text>
                          <Text style={styles.stepDetail}>{step.detail}</Text>
                        </View>
                      </View>
                    ))}
                  </View>
                )}

                <View style={styles.tipsContainer}>
                  <View style={styles.tipsHeadingRow}>
                    <Feather name="zap" size={14} color={theme.colors.primary} style={styles.tipsHeadingIcon} />
                    <Text style={styles.tipsHeading}>핵심 활용 팁</Text>
                  </View>
                  {guide.tips.map((tip, idx) => (
                    <View key={idx} style={styles.tipItem}>
                      <Text style={styles.bullet}>•</Text>
                      <Text style={styles.tipText}>{tip}</Text>
                    </View>
                  ))}
                </View>
              </View>
            ))}
          </View>
        )}

        {/* 2. FAQ 탭 */}
        {activeTab === 'faq' && (
          <View>
            <View style={styles.bannerCard}>
              <Feather name="help-circle" size={28} color={theme.colors.primary} />
              <View style={styles.bannerTextContainer}>
                <Text style={styles.bannerTitle}>자주 묻는 질문 (FAQ)</Text>
                <Text style={styles.bannerSubtitle}>
                  사용자분들이 자주 궁금해하시는 질문과 해결 팁을 모았습니다.
                </Text>
              </View>
            </View>

            {faqs.map((faq, index) => (
              <View key={index} style={styles.card}>
                <View style={styles.faqQRow}>
                  <Text style={styles.faqQBadge}>Q</Text>
                  <Text style={styles.faqQuestion}>{faq.q}</Text>
                </View>
                <View style={styles.faqDivider} />
                <View style={styles.faqARow}>
                  <Text style={styles.faqABadge}>A</Text>
                  <Text style={styles.faqAnswer}>{faq.a}</Text>
                </View>
              </View>
            ))}
          </View>
        )}

        {/* 3. 만든 사람 탭 */}
        {activeTab === 'about' && (
          <View>
            {/* 프로필 카드 */}
            <View style={styles.profileCard}>
              <View style={styles.profileAvatar}>
                <Feather name="code" size={32} color={theme.colors.primary} />
              </View>
              <Text style={styles.profileName}>Sung Baekjin (성백진)</Text>
              <Text style={styles.profileRole}>Developer & Creator</Text>
              <View style={styles.badgeContainer}>
                <View style={styles.badge}>
                  <Text style={styles.badgeText}>mydiary v{packageJson.version}</Text>
                </View>
              </View>
            </View>

            {/* 개발 취지 및 소개 카드 */}
            <View style={styles.card}>
              <View style={styles.cardHeader}>
                <Feather name="heart" size={18} color={theme.colors.primary} style={styles.cardHeaderIcon} />
                <Text style={styles.cardTitle}>앱 기획 및 개발 취지</Text>
              </View>
              <Text style={styles.aboutParagraph}>
                선생님들이 수업 일지와 학생 관리에 들이는 시간을 줄이고, 오롯이 교육에 집중할 수 있도록 돕기 위해 개발된 개인 맞춤형 수업 다이어리 앱입니다.
              </Text>
              <Text style={styles.aboutParagraph}>
                복잡하고 불필요한 기능은 덜어내고, 직관적인 달력 일정 관리와 수강생별 맞춤 수업 이력 조회, 그리고 안전한 구글 드라이브 백업 기능을 최우선으로 담았습니다.
              </Text>
            </View>

            {/* 문의 및 피드백 카드 */}
            <View style={styles.card}>
              <View style={styles.cardHeader}>
                <Feather name="mail" size={18} color={theme.colors.primary} style={styles.cardHeaderIcon} />
                <Text style={styles.cardTitle}>문의 및 지원</Text>
              </View>
              <Text style={styles.cardDesc}>
                앱 사용 중 궁금하신 점이나 개선 아이디어, 버그 제보가 있으시면 언제든지 편하게 연락해 주세요.
              </Text>

              <TouchableOpacity
                style={styles.contactRow}
                onPress={() => Linking.openURL('mailto:sbjwin4271@gmail.com')}
              >
                <Feather name="send" size={16} color={theme.colors.primary} />
                <Text style={styles.contactEmail}>sbjwin4271@gmail.com</Text>
                <Feather name="external-link" size={14} color={theme.colors.textSecondary} />
              </TouchableOpacity>
            </View>

            {/* 저작권 표시 */}
            <View style={styles.footerContainer}>
              <Text style={styles.footerText}>© 2026 Sung Baekjin (성백진). All rights reserved.</Text>
            </View>
          </View>
        )}
      </ScrollView>

      {/* 캡처 이미지 전체화면 확대 뷰어 모달 */}
      <Modal
        visible={!!selectedGuide}
        transparent
        animationType="fade"
        statusBarTranslucent
        onRequestClose={() => setSelectedGuide(null)}
      >
        <View style={[styles.zoomModalBackdrop, { paddingTop: insets.top + 12, paddingBottom: insets.bottom + 12 }]}>
          <View style={styles.zoomModalSheet}>
            <View style={styles.zoomModalHeader}>
              <View style={styles.zoomModalTitleWrap}>
                <Feather
                  name={selectedGuide?.icon || 'image'}
                  size={18}
                  color={theme.colors.primary}
                />
                <Text style={styles.zoomModalTitle} numberOfLines={2}>
                  {selectedGuide?.title}
                </Text>
              </View>
              <TouchableOpacity
                style={styles.zoomCloseBtn}
                onPress={() => setSelectedGuide(null)}
                hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                accessibilityRole="button"
                accessibilityLabel="확대 보기 닫기"
              >
                <Feather name="x" size={20} color={theme.colors.textPrimary} />
              </TouchableOpacity>
            </View>

            {selectedGuide && GUIDE_IMAGES[selectedGuide.id] && (
              <ScrollView contentContainerStyle={styles.zoomModalBody}>
                <View style={styles.zoomImageFrame}>
                  <Image
                    source={GUIDE_IMAGES[selectedGuide.id]}
                    style={styles.zoomImage}
                    resizeMode="contain"
                  />
                </View>

                {Array.isArray(selectedGuide.steps) && (
                  <View style={styles.zoomStepsBox}>
                    {selectedGuide.steps.map((step) => (
                      <View key={step.num} style={styles.stepItem}>
                        <View style={styles.stepNumBadge}>
                          <Text style={styles.stepNumText}>{step.num}</Text>
                        </View>
                        <View style={styles.stepTextCol}>
                          <Text style={styles.stepLabel}>{step.label}</Text>
                          <Text style={styles.stepDetail}>{step.detail}</Text>
                        </View>
                      </View>
                    ))}
                  </View>
                )}
              </ScrollView>
            )}
          </View>
        </View>
      </Modal>
    </View>
  );
}

const createStyles = (theme: AppTheme, isTablet: boolean, windowHeight: number) => StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.surfaceVariant,
  },
  tabBarWrap: {
    backgroundColor: theme.colors.surface,
    paddingHorizontal: theme.spacing.md,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.outline,
  },
  scrollContent: {
    padding: theme.spacing.lg,
    paddingBottom: 40,
  },
  bannerCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.colors.secondaryContainer,
    borderRadius: theme.roundness,
    padding: theme.spacing.md,
    marginBottom: 12,
    gap: 12,
  },
  bannerTextContainer: {
    flex: 1,
  },
  bannerTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: theme.colors.onSecondaryContainer,
    marginBottom: 2,
  },
  bannerSubtitle: {
    fontSize: 12,
    color: theme.colors.textSecondary,
    lineHeight: 17,
  },
  jumpChipsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingBottom: 14,
  },
  jumpChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 999,
    backgroundColor: theme.colors.cardBg,
    borderWidth: 1,
    borderColor: theme.colors.outline,
  },
  jumpChipActive: {
    backgroundColor: theme.colors.primary,
    borderColor: theme.colors.primary,
  },
  jumpChipText: {
    fontSize: 12,
    fontWeight: '700',
    color: theme.colors.textPrimary,
  },
  jumpChipTextActive: {
    color: theme.colors.onPrimary,
  },
  card: {
    backgroundColor: theme.colors.cardBg,
    borderRadius: theme.roundness,
    padding: theme.spacing.lg,
    marginBottom: 16,
    shadowColor: theme.colors.shadowColor,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  iconCircle: {
    backgroundColor: theme.colors.secondaryContainer,
    padding: 8,
    borderRadius: 20,
    marginRight: 10,
  },
  cardTitle: {
    flex: 1,
    fontSize: 16,
    fontWeight: 'bold',
    color: theme.colors.textPrimary,
    lineHeight: 22,
  },
  cardDesc: {
    fontSize: 13,
    color: theme.colors.textSecondary,
    lineHeight: 19,
    marginBottom: 12,
  },
  previewFrame: {
    position: 'relative',
    backgroundColor: theme.colors.surfaceVariant,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: theme.colors.outline,
    padding: 10,
    marginBottom: 12,
    alignItems: 'center',
    overflow: 'hidden',
  },
  previewImage: {
    width: '100%',
    height: isTablet ? 420 : 350,
    borderRadius: 8,
  },
  zoomHintPill: {
    position: 'absolute',
    right: 14,
    bottom: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: theme.colors.primaryDark || theme.colors.primary,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
    opacity: 0.92,
  },
  zoomHintText: {
    fontSize: 11,
    fontWeight: '700',
    color: theme.colors.onPrimary,
  },
  stepsContainer: {
    backgroundColor: theme.colors.surface,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: theme.colors.outline,
    padding: 12,
    marginBottom: 12,
  },
  stepsHeadingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  stepsHeading: {
    fontSize: 13,
    fontWeight: 'bold',
    color: theme.colors.primary,
  },
  stepItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
    marginBottom: 9,
  },
  stepNumBadge: {
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: theme.colors.warning,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 1,
  },
  stepNumText: {
    fontSize: 12,
    fontWeight: 'bold',
    color: theme.colors.onPrimary,
  },
  stepTextCol: {
    flex: 1,
  },
  stepLabel: {
    fontSize: 13,
    fontWeight: 'bold',
    color: theme.colors.textPrimary,
    marginBottom: 2,
  },
  stepDetail: {
    fontSize: 12,
    color: theme.colors.textSecondary,
    lineHeight: 17,
  },
  tipsContainer: {
    backgroundColor: theme.colors.inputBg,
    borderRadius: 8,
    padding: 12,
    borderLeftWidth: 3,
    borderLeftColor: theme.colors.primary,
  },
  tipsHeadingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 6,
  },
  tipsHeadingIcon: {
    marginRight: 6,
  },
  tipsHeading: {
    fontSize: 13,
    fontWeight: 'bold',
    color: theme.colors.primary,
  },
  tipItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 4,
  },
  bullet: {
    fontSize: 14,
    color: theme.colors.textSecondary,
    marginRight: 6,
    lineHeight: 18,
  },
  tipText: {
    fontSize: 12,
    color: theme.colors.textSecondary,
    flex: 1,
    lineHeight: 18,
  },
  zoomModalBackdrop: {
    flex: 1,
    backgroundColor: theme.colors.modalBackdrop,
    justifyContent: 'center',
    paddingHorizontal: 14,
  },
  zoomModalSheet: {
    backgroundColor: theme.colors.cardBg,
    borderRadius: 16,
    maxHeight: '92%',
    width: '100%',
    maxWidth: isTablet ? 720 : 520,
    alignSelf: 'center',
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: theme.colors.outline,
  },
  zoomModalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.divider,
    gap: 10,
  },
  zoomModalTitleWrap: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  zoomModalTitle: {
    flex: 1,
    fontSize: 15,
    fontWeight: 'bold',
    color: theme.colors.textPrimary,
  },
  zoomCloseBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: theme.colors.surfaceVariant,
    alignItems: 'center',
    justifyContent: 'center',
  },
  zoomModalBody: {
    padding: 14,
  },
  zoomImageFrame: {
    backgroundColor: theme.colors.surfaceVariant,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: theme.colors.outline,
    padding: 8,
    marginBottom: 14,
  },
  zoomImage: {
    width: '100%',
    height: Math.min(520, Math.round(windowHeight * 0.56)),
    borderRadius: 8,
  },
  zoomStepsBox: {
    backgroundColor: theme.colors.surface,
    borderRadius: 10,
    padding: 12,
    borderWidth: 1,
    borderColor: theme.colors.outline,
  },
  profileCard: {
    backgroundColor: theme.colors.cardBg,
    borderRadius: theme.roundness,
    padding: theme.spacing.lg,
    alignItems: 'center',
    marginBottom: 16,
    shadowColor: theme.colors.shadowColor,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  profileAvatar: {
    width: 68,
    height: 68,
    borderRadius: 34,
    backgroundColor: theme.colors.secondaryContainer,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  profileName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: theme.colors.textPrimary,
    marginBottom: 4,
  },
  profileRole: {
    fontSize: 13,
    color: theme.colors.textSecondary,
    marginBottom: 8,
  },
  badgeContainer: {
    flexDirection: 'row',
    gap: 6,
  },
  badge: {
    backgroundColor: theme.colors.secondaryContainer,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  badgeText: {
    fontSize: 12,
    fontWeight: 'bold',
    color: theme.colors.onSecondaryContainer,
  },
  aboutParagraph: {
    fontSize: 13,
    color: theme.colors.textPrimary,
    lineHeight: 20,
    marginBottom: 10,
  },
  contactRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.colors.inputBg,
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: theme.colors.outline,
    gap: 8,
  },
  contactEmail: {
    flex: 1,
    fontSize: 14,
    fontWeight: '600',
    color: theme.colors.primary,
  },
  footerContainer: {
    alignItems: 'center',
    marginVertical: 16,
  },
  footerText: {
    fontSize: 12,
    color: theme.colors.textSecondary,
  },
  faqQRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
  },
  faqQBadge: {
    fontSize: 14,
    fontWeight: 'bold',
    color: theme.colors.primary,
    backgroundColor: theme.colors.secondaryContainer,
    width: 24,
    height: 24,
    textAlign: 'center',
    lineHeight: 24,
    borderRadius: 12,
  },
  faqQuestion: {
    flex: 1,
    fontSize: 15,
    fontWeight: 'bold',
    color: theme.colors.textPrimary,
    lineHeight: 22,
  },
  faqDivider: {
    height: 1,
    backgroundColor: theme.colors.divider,
    marginVertical: 10,
  },
  faqARow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
  },
  faqABadge: {
    fontSize: 14,
    fontWeight: 'bold',
    color: theme.colors.emerald,
    backgroundColor: theme.colors.emeraldLight,
    width: 24,
    height: 24,
    textAlign: 'center',
    lineHeight: 24,
    borderRadius: 12,
  },
  faqAnswer: {
    flex: 1,
    fontSize: 13,
    color: theme.colors.textSecondary,
    lineHeight: 20,
  },
  cardHeaderIcon: {
    marginRight: 8,
  },
});
