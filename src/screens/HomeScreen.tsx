import React, { useState, useEffect, useCallback, useMemo } from 'react';
import {
  StyleSheet,
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator
} from 'react-native';
import { Feather, MaterialCommunityIcons } from '@expo/vector-icons';
import { useNavigation, useIsFocused } from '@react-navigation/native';
import { Database } from '../database/Database';
import { useTheme } from '../context/ThemeContext';
import { DAY_NAMES, getTodayFormatted, getMondayOfWeek } from '../utils/dateUtils';
import useResponsiveLayout from '../hooks/useResponsiveLayout';
import {
  printWeeklyReport,
  shareWeeklyReport,
  shareWeeklyReportDocx,
  shareWeeklyReportHwpx,
} from '../services/PrintService';
import StatusBadge from '../components/StatusBadge';
import StudentPickerModal from '../components/modals/StudentPickerModal';
import WeeklyExportModal from '../components/modals/WeeklyExportModal';
import type { DailyScheduleEntry, Student, WeeklyPlan } from '../types/models';
import type { AppNavigationProp } from '../types/navigation';
import type { AppTheme } from '../types/theme';

interface BackupNudgeState {
  show: boolean;
  isNever: boolean;
  days: number;
}

export default function HomeScreen() {
  const { theme } = useTheme();
  const { isTablet, contentMaxWidth } = useResponsiveLayout();
  const styles = useMemo(() => createStyles(theme), [theme]);
  const scrollContentStyle = useMemo(
    () => [
      styles.scrollContent,
      isTablet && { maxWidth: contentMaxWidth, width: '100%' as const, alignSelf: 'center' as const },
    ],
    [styles.scrollContent, isTablet, contentMaxWidth]
  );
  const navigation = useNavigation<AppNavigationProp>();
  const isFocused = useIsFocused();

  const [loading, setLoading] = useState(true);
  const [dailyItems, setDailyItems] = useState<DailyScheduleEntry[]>([]);
  const [activeStudents, setActiveStudents] = useState<Student[]>([]);
  const [activeStudentCount, setActiveStudentCount] = useState(0);
  const [pausedStudentCount, setPausedStudentCount] = useState(0);
  const [backupNudge, setBackupNudge] = useState<BackupNudgeState | null>(null);
  const [nudgeDismissed, setNudgeDismissed] = useState(false);
  const [studentPickerVisible, setStudentPickerVisible] = useState(false);
  const [exportModalVisible, setExportModalVisible] = useState(false);
  const [activeWeeklyPlan, setActiveWeeklyPlan] = useState<WeeklyPlan | null>(null);

  const currentMonday = useMemo(() => getMondayOfWeek(new Date()), []);
  const weekTitleInfo = useMemo(() => {
    const [y, m, d] = currentMonday.split('-').map(Number);
    const endObj = new Date(y, m - 1, d + 6);
    const weekNum = Math.ceil(d / 7);
    return {
      title: `${y}년 ${m}월 ${weekNum}주차`,
      range: `${m}/${d} ~ ${endObj.getMonth() + 1}/${endObj.getDate()}`,
    };
  }, [currentMonday]);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const today = getTodayFormatted();
      // 주간시간표에 계획된 수업 + 실제 작성된 수업 일지 통합 조회
      const items = await Database.getDailyScheduleAndRecords(today);
      const students = await Database.getAllStudents();
      const weeklyPlan = await Database.getWeeklyPlan(currentMonday);

      let active = 0;
      let paused = 0;
      const activeList: Student[] = [];
      const pausedIds = new Set<string>();
      const pausedNames = new Set<string>();
      (students || []).forEach((s) => {
        if (s.status === 'paused') {
          paused++;
          pausedIds.add(s.id);
          if (s.name) pausedNames.add(s.name);
        } else {
          active++;
          activeList.push(s);
        }
      });

      const filteredPlanItems = (weeklyPlan?.scheduleItems || []).filter((it) => {
        if (it.studentId && pausedIds.has(it.studentId)) return false;
        if (!it.studentId && it.studentName && pausedNames.has(it.studentName)) return false;
        return true;
      });
      setActiveWeeklyPlan(
        weeklyPlan ? { ...weeklyPlan, scheduleItems: filteredPlanItems } : null
      );

      setDailyItems(items || []);
      setActiveStudents(activeList);
      setActiveStudentCount(active);
      setPausedStudentCount(paused);

      // 마지막 백업 시점 확인 (스마트 백업 넛지)
      const lastBackupStr = await Database.getLastBackupTime();
      if (!lastBackupStr) {
        setBackupNudge({ show: true, isNever: true, days: 0 });
      } else {
        const diffDays = Math.floor((Date.now() - new Date(lastBackupStr).getTime()) / (1000 * 60 * 60 * 24));
        if (diffDays >= 7) {
          setBackupNudge({ show: true, isNever: false, days: diffDays });
        } else {
          setBackupNudge(null);
        }
      }
    } catch (error) {
      console.error('Failed to load dashboard data:', error);
    } finally {
      setLoading(false);
    }
  }, [currentMonday]);

  useEffect(() => {
    if (isFocused) {
      loadData();
    }
  }, [isFocused, loadData]);

  // 오늘 날짜 및 요일 문자열
  const todayInfo = useMemo(() => {
    const d = new Date();
    const year = d.getFullYear();
    const month = d.getMonth() + 1;
    const date = d.getDate();
    const dayName = DAY_NAMES[d.getDay()];
    return {
      dateText: `${year}년 ${month}월 ${date}일`,
      dayBadge: `${dayName}요일`,
    };
  }, []);

  // 오늘 수업 통계 (총 수업 수, 완료 수, 진행률)
  const stats = useMemo(() => {
    const total = dailyItems.length;
    const completed = dailyItems.filter(
      (it) => it.status === 'completed' || it.status === 'completed_extra'
    ).length;
    const remaining = total - completed;
    const progressPercent = total > 0 ? Math.round((completed / total) * 100) : 0;

    return { total, completed, remaining, progressPercent };
  }, [dailyItems]);

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={scrollContentStyle} showsVerticalScrollIndicator={false}>

        {/* 1. 상단 환영 & 브리핑 헤더 */}
        <View style={styles.headerSection}>
          <View style={styles.headerTopRow}>
            <View>
              <Text style={styles.greetingTitle}>안녕하세요, 선생님</Text>
              <View style={styles.dateBadgeRow}>
                <Text style={styles.dateText}>{todayInfo.dateText}</Text>
                <View style={styles.dayBadge}>
                  <Text style={styles.dayBadgeText}>{todayInfo.dayBadge}</Text>
                </View>
              </View>
            </View>
          </View>

          {/* 실시간 수업 진행 상태 Hero 카드 (브리핑 + 진행률 게이지 통합) */}
          <View style={styles.briefingBanner}>
            <View style={styles.briefingTopRow}>
              <View style={styles.briefingIconBox}>
                <Feather
                  name={stats.total > 0 && stats.completed === stats.total ? 'check-circle' : 'activity'}
                  size={20}
                  color={theme.colors.primary}
                />
              </View>
              <View style={styles.briefingTextBox}>
                {stats.total === 0 ? (
                  <Text style={styles.briefingMainText}>오늘은 예정된 수업 일정이 없습니다.</Text>
                ) : (
                  <Text style={styles.briefingMainText}>
                    오늘 수업 <Text style={styles.highlightText}>{stats.total}건</Text> 중{' '}
                    <Text style={styles.highlightGreen}>{stats.completed}건 일지 완료</Text> ({stats.progressPercent}%)
                  </Text>
                )}
                <Text style={styles.briefingSubText}>
                  {stats.total === 0
                    ? '새로운 수업을 등록하거나 오늘 일지를 바로 작성할 수 있습니다.'
                    : stats.remaining > 0
                      ? `남은 수업 일지 ${stats.remaining}건이 작성 대기 중입니다.`
                      : '오늘의 모든 수업 일지 작성을 마쳤습니다.'}
                </Text>
              </View>
            </View>
            {stats.total > 0 && (
              <View style={styles.heroProgressWrap}>
                <View style={styles.progressBg}>
                  <View style={[styles.progressBar, { width: `${stats.progressPercent}%` }]} />
                </View>
              </View>
            )}
          </View>
        </View>

        {/* 1-1. 스마트 클라우드 백업 권장 넛지 카드 */}
        {backupNudge && backupNudge.show && !nudgeDismissed && (
          <TouchableOpacity
            style={styles.backupNudgeCard}
            activeOpacity={0.88}
            onPress={() => navigation.navigate('Settings')}
          >
            <View style={styles.nudgeIconWrap}>
              <Feather name="cloud-off" size={20} color={theme.colors.amber} />
            </View>
            <View style={styles.nudgeTextWrap}>
              <View style={styles.nudgeHeaderRow}>
                <Text style={styles.nudgeTitle}>
                  {backupNudge.isNever
                    ? '클라우드 백업이 필요합니다'
                    : `마지막 백업 후 ${backupNudge.days}일이 지났습니다`}
                </Text>
                <View style={styles.nudgeActionPill}>
                  <Text style={styles.nudgeActionPillText}>백업하기</Text>
                  <Feather name="chevron-right" size={13} color={theme.colors.amber} />
                </View>
              </View>
              <Text style={styles.nudgeDesc}>
                기기 분실이나 변경에 대비해 소중한 수업 일지와 학생 데이터를 구글 드라이브에 안전하게 백업하세요.
              </Text>
            </View>
            <TouchableOpacity
              style={styles.nudgeCloseBtn}
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
              onPress={(e) => {
                e.stopPropagation();
                setNudgeDismissed(true);
              }}
              accessibilityRole="button"
              accessibilityLabel="백업 알림 닫기"
            >
              <Feather name="x" size={16} color={theme.colors.textSecondary} />
            </TouchableOpacity>
          </TouchableOpacity>
        )}

        {/* 2. 2단 Bento 요약 카드 (수강생 현황 + 이번 주 보고서 내보내기) */}
        <View style={styles.metricCardRow}>
          {/* 카드 1: 수강생 현황 (재원 / 휴회) */}
          <TouchableOpacity
            style={styles.metricCard}
            activeOpacity={0.8}
            onPress={() => navigation.navigate('StudentList')}
            accessibilityRole="button"
            accessibilityLabel="수강생 현황 및 주소록 열기"
          >
            <View style={styles.metricTop}>
              <View style={[styles.metricIconWrap, styles.bgEmeraldLight]}>
                <Feather name="users" size={18} color={theme.colors.emerald} />
              </View>
              <Text style={styles.metricBadgeLabel}>수강생 현황</Text>
            </View>
            <View style={styles.metricValueRow}>
              <Text style={styles.metricBigValue}>{activeStudentCount}</Text>
              <Text style={styles.metricSubCount}>재원</Text>
              {pausedStudentCount > 0 && (
                <Text style={styles.metricPausedSubCount}>
                  {`· ${pausedStudentCount} 휴회`}
                </Text>
              )}
            </View>
            <View style={styles.metricBottomLinkRow}>
              <Text style={styles.metricBottomHint}>학생 주소록 관리</Text>
              <Feather name="chevron-right" size={14} color={theme.colors.primary} />
            </View>
          </TouchableOpacity>

          {/* 카드 2: 이번 주 업무 보고서 (HWPX · DOCX · PDF 바로 내보내기) */}
          <TouchableOpacity
            style={styles.metricCard}
            activeOpacity={0.8}
            onPress={() => setExportModalVisible(true)}
            accessibilityRole="button"
            accessibilityLabel="이번 주 업무 보고서 내보내기"
          >
            <View style={styles.metricTop}>
              <View style={[styles.metricIconWrap, styles.bgAmberLight]}>
                <MaterialCommunityIcons name="file-document-outline" size={19} color={theme.colors.amber} />
              </View>
              <Text style={styles.metricBadgeLabel}>주간 보고서</Text>
            </View>
            <View style={styles.metricValueRow}>
              <Text style={styles.pdfMetricValue}>HWPX·DOCX·PDF</Text>
            </View>
            <View style={styles.metricBottomLinkRow}>
              <Text style={styles.metricBottomHint}>바로 내보내기</Text>
              <Feather name="share" size={13} color={theme.colors.primary} />
            </View>
          </TouchableOpacity>
        </View>

        {/* 3. 오늘의 수업 타임라인 (주간시간표 연동) */}
        <View style={styles.sectionContainer}>
          <View style={styles.sectionHeaderRow}>
            <View style={styles.sectionTitleRow}>
              <Feather name="clock" size={18} color={theme.colors.primary} />
              <Text style={styles.sectionTitle}>오늘의 수업 일정</Text>
            </View>
            <TouchableOpacity
              style={styles.seeAllBtn}
              onPress={() => navigation.navigate('Calendar')}
              accessibilityRole="button"
              accessibilityLabel="달력 전체보기"
            >
              <View style={styles.seeAllRow}>
                <Text style={styles.seeAllText}>달력 전체보기</Text>
                <Feather name="chevron-right" size={14} color={theme.colors.primary} />
              </View>
            </TouchableOpacity>
          </View>

          {loading ? (
            <ActivityIndicator size="small" color={theme.colors.primary} style={styles.loader} />
          ) : dailyItems.length === 0 ? (
            <View style={styles.emptyScheduleBox}>
              <View style={styles.emptyIconCircle}>
                <Feather name="coffee" size={28} color={theme.colors.outline} />
              </View>
              <Text style={styles.emptyTitle}>오늘 예정된 수업 일정이 없습니다.</Text>
              <Text style={styles.emptySub}>
                [주간 시간표]에서 수업 일정을 등록하거나, 아래 버튼으로 즉시 작성할 수 있습니다.
              </Text>
              <TouchableOpacity
                style={styles.emptyAddBtn}
                onPress={() => navigation.navigate('WeeklyPlan')}
              >
                <Feather name="calendar" size={14} color={theme.colors.primary} />
                <Text style={styles.emptyAddBtnText}>주간 시간표로 이동</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <View style={isTablet ? styles.scheduleGridTablet : null}>
              {dailyItems.map((item, index) => {
                const isDone = item.status === 'completed' || item.status === 'completed_extra';
                const rec = item.record;

                return (
                  <TouchableOpacity
                    key={item.id || index}
                    style={[
                      styles.scheduleCard,
                      isTablet && styles.scheduleCardTablet,
                      isDone ? styles.scheduleCardDone : styles.scheduleCardPlanned,
                    ]}
                    activeOpacity={0.7}
                    onPress={() => {
                      if (isDone) {
                        navigation.navigate('ClassRecord', {
                          studentId: item.studentId || rec?.student_id || undefined,
                          recordId: rec?.id || item.id,
                        });
                      } else {
                        navigation.navigate('ClassRecord', {
                          studentId: item.studentId || undefined,
                          initialDate: getTodayFormatted(),
                          initialTime: item.classTime || undefined,
                          initialCourse: item.course || undefined,
                        });
                      }
                    }}
                  >
                    <View style={styles.scheduleCardMain}>
                      {/* 시간 컬럼 */}
                      <View style={[styles.timePill, isDone && styles.timePillDone]}>
                        <Feather
                          name="clock"
                          size={12}
                          color={isDone ? theme.colors.successDark : theme.colors.amberDark}
                        />
                        <Text style={[styles.timePillText, isDone && styles.timePillTextDone]}>
                          {item.classTime || '10:00'}
                        </Text>
                      </View>

                      {/* 정보 컬럼 */}
                      <View style={styles.scheduleInfo}>
                        <View style={styles.studentNameRow}>
                          <Text style={styles.scheduleStudentName}>{item.studentName}</Text>
                          <StatusBadge status={isDone ? 'done' : 'planned'} size="sm" />
                        </View>

                        <View style={styles.courseTagRow}>
                          <Text style={styles.courseTagText}>{item.course || '과목 미지정'}</Text>
                          {item.paymentType ? (
                            <Text style={styles.payTagText}>• {item.paymentType}</Text>
                          ) : null}
                        </View>
                      </View>

                      {/* 액션 버튼 */}
                      <View style={styles.actionBtnContainer}>
                        {isDone ? (
                          <View style={styles.editIconBadge}>
                            <Feather name="edit-2" size={14} color={theme.colors.successDark} />
                          </View>
                        ) : (
                          <View style={styles.writePromptBtn}>
                            <Text style={styles.writePromptBtnText}>일지 작성</Text>
                            <Feather name="chevron-right" size={14} color={theme.colors.onPrimary} />
                          </View>
                        )}
                      </View>
                    </View>

                    {/* 하단 진도 내용 or 주소/메모 미리보기 */}
                    {isDone ? (
                      <View style={styles.recordPreviewBox}>
                        <Feather name="file-text" size={12} color={theme.colors.successText} style={styles.previewIcon} />
                        <Text style={styles.recordPreviewText} numberOfLines={1}>
                          {rec?.content || '기록된 수업 일지 내용이 있습니다.'}
                        </Text>
                      </View>
                    ) : item.statusNote ? (
                      <View style={styles.notePreviewBox}>
                        <Feather name="bookmark" size={12} color={theme.colors.errorDark} style={styles.previewIcon} />
                        <Text style={styles.notePreviewText} numberOfLines={1}>
                          {item.statusNote}
                        </Text>
                      </View>
                    ) : null}
                  </TouchableOpacity>
                );
              })}
            </View>
          )}
        </View>

        {/* 4. 실행형 빠른 작업 (하단 탭바 중복 대신 핵심 즉시 작업 배치) */}
        <View style={styles.sectionContainer}>
          <Text style={styles.sectionTitle}>빠른 실행</Text>
          <View style={styles.quickActionBar}>
            <TouchableOpacity
              style={[styles.quickActionTile, styles.quickTilePrimary]}
              activeOpacity={0.8}
              onPress={() => setStudentPickerVisible(true)}
              accessibilityRole="button"
              accessibilityLabel="오늘 수업 일지 바로 작성"
            >
              <View style={[styles.tileIconCircle, styles.tileIconPrimary]}>
                <Feather name="edit-3" size={18} color={theme.colors.onPrimary} />
              </View>
              <Text style={styles.tileTitle}>일지 바로 작성</Text>
              <Text style={styles.tileSub}>학생 선택 후 오늘 기록</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.quickActionTile, styles.quickTileGreen]}
              activeOpacity={0.8}
              onPress={() => navigation.navigate('StudentDetail')}
              accessibilityRole="button"
              accessibilityLabel="새 학생 등록하기"
            >
              <View style={[styles.tileIconCircle, styles.tileIconGreen]}>
                <Feather name="user-plus" size={18} color={theme.colors.onPrimary} />
              </View>
              <Text style={styles.tileTitle}>새 학생 등록</Text>
              <Text style={styles.tileSub}>프로필 & 정규 일정</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.quickActionTile, styles.quickTileAmber]}
              activeOpacity={0.8}
              onPress={() => setExportModalVisible(true)}
              accessibilityRole="button"
              accessibilityLabel="이번 주 보고서 내보내기"
            >
              <View style={[styles.tileIconCircle, styles.tileIconAmber]}>
                <Feather name="share-2" size={18} color={theme.colors.onPrimary} />
              </View>
              <Text style={styles.tileTitle}>주간 보고서</Text>
              <Text style={styles.tileSub}>HWPX·DOCX·PDF 공유</Text>
            </TouchableOpacity>
          </View>
        </View>

      </ScrollView>

      <StudentPickerModal
        visible={studentPickerVisible}
        students={activeStudents}
        title="일지를 작성할 학생 선택"
        onSelect={(student) => {
          setStudentPickerVisible(false);
          navigation.navigate('ClassRecord', {
            studentId: student.id,
            initialDate: getTodayFormatted(),
          });
        }}
        onClose={() => setStudentPickerVisible(false)}
        onNavigateAddStudent={() => navigation.navigate('StudentDetail')}
      />

      <WeeklyExportModal
        visible={exportModalVisible}
        onClose={() => setExportModalVisible(false)}
        weekTitleInfo={weekTitleInfo}
        onPrint={() => printWeeklyReport(activeWeeklyPlan)}
        onSharePdf={() => shareWeeklyReport(activeWeeklyPlan)}
        onShareDocx={() => shareWeeklyReportDocx(activeWeeklyPlan)}
        onShareHwpx={() => shareWeeklyReportHwpx(activeWeeklyPlan)}
      />
    </View>
  );
}

const createStyles = (theme: AppTheme) => StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.surfaceVariant,
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingTop: 10,
    paddingBottom: 16,
  },
  headerSection: {
    marginBottom: 16,
  },
  headerTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  greetingTitle: {
    fontSize: 22,
    fontWeight: '800',
    color: theme.colors.textPrimary,
    marginBottom: 4,
  },
  dateBadgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  dateText: {
    fontSize: 13,
    fontWeight: '600',
    color: theme.colors.textSecondary,
  },
  dayBadge: {
    backgroundColor: theme.colors.tableHeaderBg,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
  },
  dayBadgeText: {
    fontSize: 11,
    fontWeight: '700',
    color: theme.colors.textSecondary,
  },
  briefingBanner: {
    backgroundColor: theme.colors.cardBg,
    padding: 14,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: theme.colors.borderLight,
    shadowColor: theme.colors.shadowColor,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 2,
    gap: 10,
  },
  briefingTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  heroProgressWrap: {
    paddingTop: 2,
  },
  briefingIconBox: {
    width: 38,
    height: 38,
    borderRadius: 10,
    backgroundColor: theme.colors.successSurface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  briefingTextBox: {
    flex: 1,
  },
  briefingMainText: {
    fontSize: 14,
    fontWeight: '700',
    color: theme.colors.textPrimary,
    marginBottom: 2,
  },
  highlightText: {
    color: theme.colors.primary,
    fontWeight: '800',
  },
  highlightGreen: {
    color: theme.colors.success,
    fontWeight: '800',
  },
  briefingSubText: {
    fontSize: 11.5,
    color: theme.colors.textSecondary,
  },
  metricCardRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 20,
  },
  metricCard: {
    flex: 1,
    backgroundColor: theme.colors.cardBg,
    padding: 12,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: theme.colors.borderLight,
    shadowColor: theme.colors.shadowColor,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 2,
    justifyContent: 'space-between',
  },
  metricCardPrimary: {
    borderColor: theme.colors.indigoBorder,
  },
  metricTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  metricIconWrap: {
    width: 30,
    height: 30,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  metricBadgeLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: theme.colors.textSecondary,
  },
  metricValueRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 4,
    marginBottom: 8,
  },
  metricBigValue: {
    fontSize: 22,
    fontWeight: '800',
    color: theme.colors.textPrimary,
  },
  metricSubCount: {
    fontSize: 11,
    fontWeight: '600',
    color: theme.colors.textSecondary,
  },
  metricPausedSubCount: {
    fontSize: 11,
    fontWeight: '600',
    color: theme.colors.placeholder,
    marginLeft: 3,
  },
  progressBg: {
    height: 4,
    backgroundColor: theme.colors.borderLight,
    borderRadius: 2,
    overflow: 'hidden',
  },
  progressBar: {
    height: '100%',
    backgroundColor: theme.colors.primary,
    borderRadius: 2,
  },
  metricBottomLinkRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 2,
  },
  metricBottomHint: {
    fontSize: 12,
    fontWeight: '700',
    color: theme.colors.primary,
  },
  sectionContainer: {
    marginBottom: 22,
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
    paddingHorizontal: 2,
  },
  sectionTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: theme.colors.textPrimary,
  },
  seeAllBtn: {
    paddingVertical: 4,
    paddingHorizontal: 6,
  },
  seeAllRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
  },
  seeAllText: {
    fontSize: 12,
    color: theme.colors.primary,
    fontWeight: '700',
  },
  loader: {
    marginVertical: 20,
  },
  emptyScheduleBox: {
    backgroundColor: theme.colors.cardBg,
    padding: 24,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: theme.colors.borderLight,
    borderStyle: 'dashed',
  },
  emptyIconCircle: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: theme.colors.surfaceVariant,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
  },
  emptyTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: theme.colors.textPrimary,
    marginBottom: 4,
  },
  emptySub: {
    fontSize: 11.5,
    color: theme.colors.textSecondary,
    textAlign: 'center',
    marginBottom: 14,
    lineHeight: 16,
  },
  emptyAddBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: theme.colors.secondaryContainer,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 8,
  },
  emptyAddBtnText: {
    fontSize: 12,
    fontWeight: '700',
    color: theme.colors.primary,
  },
  scheduleGridTablet: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  scheduleCardTablet: {
    width: '48.8%',
    marginBottom: 0,
  },
  scheduleCard: {
    backgroundColor: theme.colors.cardBg,
    borderRadius: 14,
    padding: 14,
    marginBottom: 10,
    borderWidth: 1,
    shadowColor: theme.colors.shadowColor,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.03,
    shadowRadius: 4,
    elevation: 2,
  },
  scheduleCardPlanned: {
    borderColor: theme.colors.warningBorder,
    backgroundColor: theme.colors.amberSurface,
  },
  scheduleCardDone: {
    borderColor: theme.colors.successBorder,
    backgroundColor: theme.colors.successSurface,
  },
  scheduleCardMain: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  timePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: theme.colors.amberLight,
    paddingHorizontal: 8,
    paddingVertical: 5,
    borderRadius: 8,
    marginRight: 10,
  },
  timePillDone: {
    backgroundColor: theme.colors.successLight,
  },
  timePillText: {
    fontSize: 12,
    fontWeight: '800',
    color: theme.colors.amberDark,
  },
  timePillTextDone: {
    color: theme.colors.successDark,
  },
  scheduleInfo: {
    flex: 1,
    marginRight: 8,
  },
  studentNameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 3,
  },
  scheduleStudentName: {
    fontSize: 15,
    fontWeight: '800',
    color: theme.colors.textPrimary,
  },
  courseTagRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  courseTagText: {
    fontSize: 12,
    fontWeight: '600',
    color: theme.colors.infoDark,
  },
  payTagText: {
    fontSize: 11,
    color: theme.colors.textSecondary,
  },
  actionBtnContainer: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  writePromptBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
    backgroundColor: theme.colors.primary,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
  },
  writePromptBtnText: {
    fontSize: 11,
    fontWeight: '700',
    color: theme.colors.onPrimary,
  },
  editIconBadge: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: theme.colors.successLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  recordPreviewBox: {
    marginTop: 8,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: theme.colors.divider,
    flexDirection: 'row',
    alignItems: 'center',
  },
  previewIcon: {
    marginRight: 6,
  },
  recordPreviewText: {
    fontSize: 12,
    color: theme.colors.successText,
    flex: 1,
  },
  notePreviewBox: {
    marginTop: 8,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: theme.colors.divider,
    flexDirection: 'row',
    alignItems: 'center',
  },
  notePreviewText: {
    fontSize: 11.5,
    color: theme.colors.errorDark,
    fontWeight: '600',
    flex: 1,
  },
  quickActionBar: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 10,
  },
  quickActionTile: {
    flex: 1,
    padding: 12,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: theme.colors.borderLight,
    minHeight: 96,
  },
  quickTilePrimary: {
    backgroundColor: theme.colors.secondaryContainer,
    borderColor: theme.colors.primary + '35',
  },
  tileIconPrimary: {
    backgroundColor: theme.colors.primary,
  },
  tileIconCircle: {
    width: 34,
    height: 34,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  tileTitle: {
    fontSize: 13.5,
    fontWeight: '800',
    color: theme.colors.textPrimary,
    marginBottom: 2,
  },
  tileSub: {
    fontSize: 11.5,
    color: theme.colors.textSecondary,
    lineHeight: 15,
  },
  bgIndigoLight: {
    backgroundColor: theme.colors.indigoLight,
  },
  bgEmeraldLight: {
    backgroundColor: theme.colors.emeraldLight,
  },
  bgAmberLight: {
    backgroundColor: theme.colors.amberSurface,
  },
  pdfMetricValue: {
    fontSize: 14.5,
    fontWeight: '800',
    color: theme.colors.amberDark,
  },
  quickTileIndigo: {
    backgroundColor: theme.colors.indigoLight,
  },
  tileIconIndigo: {
    backgroundColor: theme.colors.indigo,
  },
  quickTileEmerald: {
    backgroundColor: theme.colors.emeraldLight,
  },
  tileIconEmerald: {
    backgroundColor: theme.colors.emerald,
  },
  quickTileGreen: {
    backgroundColor: theme.colors.successSurface,
  },
  tileIconGreen: {
    backgroundColor: theme.colors.success,
  },
  quickTileAmber: {
    backgroundColor: theme.colors.amberSurface,
  },
  tileIconAmber: {
    backgroundColor: theme.colors.amber,
  },
  backupNudgeCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: theme.colors.amberSurface,
    borderWidth: 1,
    borderColor: theme.colors.amberBorder,
    borderRadius: 14,
    padding: 14,
    marginHorizontal: 16,
    marginBottom: 16,
    shadowColor: theme.colors.amber,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 2,
  },
  nudgeIconWrap: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: theme.colors.amberLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  nudgeTextWrap: {
    flex: 1,
    paddingRight: 6,
  },
  nudgeHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  nudgeTitle: {
    fontSize: 13.5,
    fontWeight: '700',
    color: theme.colors.amberText,
    flex: 1,
  },
  nudgeActionPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.colors.amberLight,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    marginLeft: 6,
  },
  nudgeActionPillText: {
    fontSize: 11,
    fontWeight: '700',
    color: theme.colors.amber,
  },
  nudgeDesc: {
    fontSize: 12,
    color: theme.colors.amberDark,
    lineHeight: 16,
  },
  nudgeCloseBtn: {
    padding: 4,
    marginLeft: 2,
  },
});
