import React, { useState, useEffect, useCallback, useRef, useMemo } from 'react';
import {
  StyleSheet,
  View,
  Text,
  TouchableOpacity,
  FlatList,
  ActivityIndicator,
  Animated,
  PanResponder,
  type ListRenderItemInfo,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Calendar, LocaleConfig, type DateData } from 'react-native-calendars';
import { Feather } from '@expo/vector-icons';
import { useNavigation, useIsFocused } from '@react-navigation/native';
import { Database } from '../database/Database';
import { useTheme } from '../context/ThemeContext';
import { getTodayFormatted } from '../utils/dateUtils';
import { triggerSelection } from '../utils/haptics';
import FloatingActionButton from '../components/FloatingActionButton';
import StatusBadge from '../components/StatusBadge';
import StudentPickerModal from '../components/modals/StudentPickerModal';
import type { ClassRecord, DailyScheduleEntry, Student } from '../types/models';
import type { AppNavigationProp } from '../types/navigation';
import type { AppTheme } from '../types/theme';

interface CalendarMarking {
  selected?: boolean;
  classCount?: number;
}

interface CustomDayProps {
  date?: DateData;
  state?: string;
  marking?: CalendarMarking;
  onPress?: (date: DateData) => void;
}

// 달력 한글 설정
LocaleConfig.locales.ko = {
  monthNames: ['1월', '2월', '3월', '4월', '5월', '6월', '7월', '8월', '9월', '10월', '11월', '12월'],
  monthNamesShort: ['1월', '2월', '3월', '4월', '5월', '6월', '7월', '8월', '9월', '10월', '11월', '12월'],
  dayNames: ['일요일', '월요일', '화요일', '수요일', '목요일', '금요일', '토요일'],
  dayNamesShort: ['일', '월', '화', '수', '목', '금', '토'],
  today: '오늘',
};
LocaleConfig.defaultLocale = 'ko';

const CustomDay = React.memo(({ date, state, marking, onPress }: CustomDayProps) => {
  const { theme } = useTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);
  if (!date) return null;
  const isSelected = marking?.selected;
  const classCount = marking?.classCount || 0;
  const isToday = state === 'today';

  return (
    <TouchableOpacity
      onPress={() => onPress?.(date)}
      style={[
        styles.dayContainer,
        isSelected && styles.selectedDay
      ]}
    >
      <Text
        style={[
          styles.dayText,
          state === 'disabled' && styles.disabledDayText,
          isToday && styles.todayText,
          isSelected && styles.selectedDayText
        ]}
      >
        {date.day}
      </Text>
      {classCount > 0 && (
        <View style={styles.classBadge}>
          <Text style={styles.classBadgeText}>{`수업 ${classCount}`}</Text>
        </View>
      )}
    </TouchableOpacity>
  );
});

/**
 * 월간/주간 달력 기반으로 일별 수업 일지를 조회하고 관리하는 화면 컴포넌트
 */
export default function CalendarScreen() {
  const { theme } = useTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);
  const navigation = useNavigation<AppNavigationProp>();
  const isFocused = useIsFocused();

  const [selectedDate, setSelectedDate] = useState(getTodayFormatted());
  const [records, setRecords] = useState<DailyScheduleEntry[]>([]);
  const [students, setStudents] = useState<Student[]>([]);
  const [loading, setLoading] = useState(true);
  const [studentSelectVisible, setStudentSelectVisible] = useState(false);
  const [markedDates, setMarkedDates] = useState<Record<string, CalendarMarking>>({});

  // 달력 접기/펼치기 상태 및 애니메이션 관리를 위한 상태 및 ref
  const [isCollapsed, setIsCollapsed] = useState(false);
  const calendarAnim = useRef(new Animated.Value(1)).current; // 1: 펼침, 0: 접힘

  // 달력 접기 애니메이션 처리 함수
  const collapseCalendar = useCallback(() => {
    setIsCollapsed(true);
    Animated.timing(calendarAnim, {
      toValue: 0,
      duration: 250,
      useNativeDriver: false,
    }).start();
  }, [calendarAnim]);

  // 달력 펼치기 애니메이션 처리 함수
  const expandCalendar = useCallback(() => {
    setIsCollapsed(false);
    Animated.timing(calendarAnim, {
      toValue: 1,
      duration: 250,
      useNativeDriver: false,
    }).start();
  }, [calendarAnim]);

  // 접기/펼치기 토글 처리 함수
  const toggleCalendar = useCallback(() => {
    triggerSelection();
    if (isCollapsed) {
      expandCalendar();
    } else {
      collapseCalendar();
    }
  }, [isCollapsed, expandCalendar, collapseCalendar]);

  // 제스처 감지 (PanResponder) - 달력 전체 및 핸들바 어디서나 드래그하여 접기/펼치기
  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => false,
      onMoveShouldSetPanResponder: (_, gestureState) => {
        // 수직 드래그 방향이 명확하고(dy > dx), 10px 이상 슬라이드 시 드래그 감지
        const { dx, dy } = gestureState;
        return Math.abs(dy) > 10 && Math.abs(dy) > Math.abs(dx);
      },
      onPanResponderRelease: (_, gestureState) => {
        if (gestureState.dy < -20) {
          // 위로 드래그 시 접기
          collapseCalendar();
        } else if (gestureState.dy > 20) {
          // 아래로 드래그 시 펼치기
          expandCalendar();
        }
      },
    })
  ).current;

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const allRecs = await Database.getAllRecords();
      const allStuds = await Database.getAllStudents();
      // 수업 추가 대상 학생 목록: 재원생만 필터링하여 가나다(이름)순 정렬
      const activeStuds = (allStuds || []).filter((s) => s.status !== 'paused');
      const sortedStuds = activeStuds.sort((a, b) =>
        (a.name || '').localeCompare(b.name || '', 'ko')
      );
      setStudents(sortedStuds);

      const dateGroups: Record<string, ClassRecord[]> = {};
      allRecs.forEach((rec) => {
        if (!dateGroups[rec.class_date]) {
          dateGroups[rec.class_date] = [];
        }
        dateGroups[rec.class_date].push(rec);
      });

      const newMarkedDates: Record<string, CalendarMarking> = {};

      Object.keys(dateGroups).forEach(date => {
        const recordsForDate = dateGroups[date];
        newMarkedDates[date] = {
          classCount: recordsForDate.length
        };
      });

      newMarkedDates[selectedDate] = {
        ...newMarkedDates[selectedDate],
        selected: true,
      };

      setMarkedDates(newMarkedDates);

      // 시간표 계획 + 실제 작성된 수업 일지 통합 조회
      const dailyItems = await Database.getDailyScheduleAndRecords(selectedDate);
      setRecords(dailyItems);
    } catch (e) {
      console.error('Failed to load calendar data:', e);
    } finally {
      setLoading(false);
    }
  }, [selectedDate]);

  useEffect(() => {
    if (isFocused) {
      loadData();
    }
  }, [isFocused, loadData]);

  const handleDayPress = (day: DateData) => {
    setSelectedDate(day.dateString);
  };

  const handleOpenStudentSelect = () => {
    setStudentSelectVisible(true);
  };

  const handleSelectStudentForRecord = (student: Student | string) => {
    const targetId = typeof student === 'object' ? student.id : student;
    setStudentSelectVisible(false);
    navigation.navigate('ClassRecord', {
      studentId: targetId,
      selectedDate
    });
  };

  // 수업 아이템 렌더링 (작성 완료 일지 vs 주간시간표 예정 수업)
  const renderRecordItem = ({ item, index }: ListRenderItemInfo<DailyScheduleEntry>) => {
    const isPlannedOnly = item.status === 'planned';

    // 달력의 점 색상과 동일한 규칙으로 카드 왼쪽 띠(Border) 색상 결정
    const dotColors = [theme.colors.primary, theme.colors.indigo, theme.colors.emerald, theme.colors.amber, theme.colors.pink];
    const cardColor = isPlannedOnly ? theme.colors.amber : dotColors[index % dotColors.length];

    // 시간 포맷팅 (항상 2줄로 일관되게 표시: 예: 오전 / 10:00, 오후 / 05:30)
    let periodText = '수업';
    let timeText = item.classTime || '--:--';

    if (item.classTime) {
      const raw = item.classTime.trim();
      const startPart = raw.split(/~|-/)[0].trim();
      const isExplicitAm = startPart.includes('오전');
      const isExplicitPm = startPart.includes('오후');

      const colonMatch = startPart.match(/(\d{1,2})\s*:\s*(\d{1,2})/);
      if (colonMatch) {
        let hour = parseInt(colonMatch[1], 10);
        const minute = parseInt(colonMatch[2], 10);
        let period = '오전';

        if (hour >= 12) {
          period = '오후';
          if (hour > 12) hour -= 12;
        } else if (isExplicitPm || (hour >= 1 && hour <= 6 && !isExplicitAm)) {
          period = '오후';
        } else if (hour === 0) {
          hour = 12;
        }

        const formattedHour = String(hour).padStart(2, '0');
        const formattedMinute = String(minute).padStart(2, '0');
        periodText = period;
        timeText = `${formattedHour}:${formattedMinute}`;
      }
    }

    const tagLabel = item.paymentType || '지사입금';

    // 1) 아직 일지가 작성되지 않은 주간시간표 예정 수업인 경우
    if (isPlannedOnly) {
      return (
        <TouchableOpacity
          style={[styles.agendaCard, styles.plannedAgendaCard]}
          onPress={() =>
            navigation.navigate('ClassRecord', {
              studentId: item.studentId || undefined,
              initialDate: selectedDate,
              initialTime: item.classTime || undefined,
              initialCourse: item.course || undefined,
            })
          }
        >
          <View style={styles.cardMainRow}>
            <View style={styles.timeColumn}>
              <Text style={styles.timeAmPmPlanned}>{periodText}</Text>
              <Text style={styles.timeTextLargePlanned}>{timeText}</Text>
            </View>

            <View style={styles.infoColumn}>
              <View style={styles.nameWithStatusRow}>
                <Text style={styles.studentNameText}>{item.studentName}</Text>
                <StatusBadge status="planned" size="sm" />
              </View>
              <View style={styles.subjectRow}>
                <Text style={styles.subjectText}>{item.course || '과목 미입력'}</Text>
              </View>
            </View>

            <View style={styles.writeActionBtn}>
              <Text style={styles.writeActionBtnText}>일지 작성 ➔</Text>
            </View>
          </View>

          {item.statusNote ? (
            <View style={styles.plannedNoteBox}>
              <Feather name="bookmark" size={12} color={theme.colors.errorDark} style={styles.noteBoxIcon} />
              <Text style={styles.plannedNoteText}>{item.statusNote}</Text>
            </View>
          ) : (
            <View style={styles.previewContainer}>
              <Text style={styles.plannedPromptText}>
                수업 후 터치하여 오늘 진행한 진도와 내용을 기록하세요.
              </Text>
            </View>
          )}
        </TouchableOpacity>
      );
    }

    // 2) 실제 수업 일지가 작성 완료된 항목인 경우
    const rec = item.record;
    return (
      <TouchableOpacity
        style={[styles.agendaCard, { borderLeftColor: cardColor }]}
        onPress={() =>
          navigation.navigate('ClassRecord', {
            studentId: item.studentId || rec?.student_id || undefined,
            recordId: rec?.id || item.id,
          })
        }
      >
        <View style={styles.cardMainRow}>
          <View style={styles.timeColumn}>
            <Text style={styles.timeAmPm}>{periodText}</Text>
            <Text style={styles.timeTextLarge}>{timeText}</Text>
          </View>

          <View style={styles.infoColumn}>
            <View style={styles.nameWithStatusRow}>
              <Text style={styles.studentNameText}>{item.studentName}</Text>
              <StatusBadge status="done" size="sm" />
            </View>
            <View style={styles.subjectRow}>
              <Text style={styles.subjectText}>{item.course || rec?.course || '과목 미입력'}</Text>
            </View>
          </View>

          <View style={styles.actionColumn}>
            <View style={[styles.badgeContainer, { backgroundColor: cardColor + '1A' }]}>
              <Text style={[styles.badgeText, { color: cardColor }]}>{tagLabel}</Text>
            </View>
          </View>
        </View>

        {/* 작성된 실제 진도 및 내용 미리보기 */}
        <View style={styles.previewContainer}>
          <Text style={styles.recordContentText} numberOfLines={2}>
            {rec?.content || '기록된 수업 내용이 없습니다.'}
          </Text>
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <SafeAreaView style={styles.container} edges={['bottom']}>
      {/* 캘린더 애니메이션 래퍼 컴포넌트 (달력 본문 어디서나 슬라이드 제스처 동작) */}
      <Animated.View
        {...panResponder.panHandlers}
        style={[
          styles.calendarAnimatedWrapper,
          {
            maxHeight: calendarAnim.interpolate({
              inputRange: [0, 1],
              outputRange: [0, 440], // 6주 달력(30, 31일 등)도 가려지지 않도록 높이 440px로 확장
            }),
            opacity: calendarAnim.interpolate({
              inputRange: [0, 0.3, 1],
              outputRange: [0, 0.5, 1],
            }),
          },
        ]}
      >
        <View style={styles.calendarContainer}>
          <Calendar
            key={theme.isDark ? 'dark' : 'light'}
            current={selectedDate}
            monthFormat={'yyyy년 MM월'} // 년도와 월을 한글화
            onDayPress={handleDayPress}
            markedDates={markedDates}
            dayComponent={CustomDay}
            theme={{
              backgroundColor: theme.colors.surface,
              calendarBackground: theme.colors.surface,
              arrowColor: theme.colors.primary,
              monthTextColor: theme.colors.textPrimary,
              textSectionTitleColor: theme.colors.textSecondary,
              textMonthFontWeight: 'bold',
              textDayHeaderFontWeight: '600',
            }}
          />
        </View>
      </Animated.View>

      {/* 접기/펼치기 제스처 & 핸들 바 영역 */}
      <TouchableOpacity
        activeOpacity={0.7}
        onPress={toggleCalendar}
        style={styles.handleContainer}
        {...panResponder.panHandlers}
      >
        <View style={styles.handlePill} />
        <View style={styles.handleContent}>
          <Feather
            name={isCollapsed ? 'chevron-down' : 'chevron-up'}
            size={16}
            color={theme.colors.textSecondary}
          />
          <Text style={styles.handleText}>
            {isCollapsed ? '달력 펼치기' : '달력 접기'}
          </Text>
        </View>
      </TouchableOpacity>

      {/* 일정 목록 */}
      <View style={styles.agendaListContainer}>
        <Text style={styles.agendaTitle}>
          {selectedDate.split('-')[1]}월 {selectedDate.split('-')[2]}일 수업
        </Text>

        {loading ? (
          <ActivityIndicator size="large" color={theme.colors.primary} style={styles.loader} />
        ) : records.length === 0 ? (
          <View style={styles.emptyContainer}>
            <Feather name="calendar" size={32} color={theme.colors.outline} />
            <Text style={styles.emptyText}>예정된 수업이 없습니다.</Text>
            <TouchableOpacity
              style={styles.addRecordButtonInline}
              onPress={handleOpenStudentSelect}
            >
              <Text style={styles.addRecordButtonInlineText}>+ 새 수업 추가</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <FlatList
            data={records}
            keyExtractor={(item) => item.id}
            renderItem={renderRecordItem}
            contentContainerStyle={styles.listContent}
          />
        )}
      </View>

      {/* 플로팅 버튼 */}
      {records.length > 0 && (
        <FloatingActionButton
          icon="plus"
          onPress={handleOpenStudentSelect}
        />
      )}

      {/* 공용 학생 선택 모달 */}
      <StudentPickerModal
        visible={studentSelectVisible}
        students={students}
        onSelect={handleSelectStudentForRecord}
        onClose={() => setStudentSelectVisible(false)}
        onNavigateAddStudent={() => navigation.navigate('StudentList')}
      />
    </SafeAreaView>
  );
}

const createStyles = (theme: AppTheme) => StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.surfaceVariant,
  },
  calendarAnimatedWrapper: {
    overflow: 'hidden',
  },
  calendarContainer: {
    backgroundColor: theme.colors.surface,
    paddingBottom: 8,
  },
  handleContainer: {
    backgroundColor: theme.colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 6,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.outline,
  },
  handlePill: {
    width: 36,
    height: 4,
    borderRadius: 2,
    backgroundColor: theme.colors.outline,
    marginBottom: 4,
    opacity: 0.6,
  },
  handleContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  handleText: {
    fontSize: 12,
    color: theme.colors.textSecondary,
    marginLeft: 4,
    fontWeight: '600',
  },
  agendaListContainer: {
    flex: 1,
    padding: theme.spacing.lg,
  },
  agendaTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: theme.colors.textPrimary,
    marginBottom: theme.spacing.md,
  },
  agendaCard: {
    backgroundColor: theme.colors.cardBg,
    borderRadius: theme.roundness,
    marginBottom: theme.spacing.md,
    shadowColor: theme.colors.shadowColor,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
    overflow: 'hidden', // 왼쪽 보더 반경 유지를 위해
    borderLeftWidth: 4,
  },
  cardMainRow: {
    flexDirection: 'row',
    padding: theme.spacing.md,
    paddingBottom: 8, // 미리보기가 아래에 있으므로 간격 축소
  },
  timeColumn: {
    width: 65,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: theme.spacing.sm,
  },
  timeAmPm: {
    fontSize: 12,
    color: theme.colors.textSecondary,
    fontWeight: '600',
    marginBottom: 2,
    textAlign: 'center',
  },
  timeTextLarge: {
    fontSize: 17,
    fontWeight: '700',
    color: theme.colors.primary,
    textAlign: 'center',
    letterSpacing: -0.5,
  },
  infoColumn: {
    flex: 1,
    justifyContent: 'center',
  },
  studentNameText: {
    fontSize: 16,
    fontWeight: '600',
    color: theme.colors.textPrimary,
    marginBottom: 4,
  },
  subjectRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  musicIcon: {
    marginRight: 4,
  },
  subjectText: {
    fontSize: 13,
    color: theme.colors.textSecondary,
  },
  actionColumn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
  },
  badgeContainer: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    marginRight: 4,
  },
  badgeText: {
    fontSize: 11,
    fontWeight: '600',
  },
  moreIcon: {
    padding: 2,
  },
  previewContainer: {
    paddingHorizontal: theme.spacing.md,
    paddingBottom: theme.spacing.md,
    paddingLeft: 16 + 65 + 8, // timeColumn 너비만큼 들여쓰기
  },
  recordContentText: {
    fontSize: 13,
    color: theme.colors.textSecondary,
    fontStyle: 'italic', // 기존 앱과의 차별화를 위해 기울임꼴 적용
  },
  loader: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingBottom: 40,
  },
  emptyText: {
    fontSize: 15,
    color: theme.colors.textSecondary,
    marginTop: 12,
    marginBottom: 16,
  },
  addRecordButtonInline: {
    backgroundColor: theme.colors.secondaryContainer,
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: theme.roundness,
  },
  addRecordButtonInlineText: {
    color: theme.colors.onSecondaryContainer,
    fontWeight: 'bold',
    fontSize: 14,
  },
  listContent: {
    paddingBottom: 80,
  },
  dayContainer: {
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 18,
    position: 'relative',
  },
  selectedDay: {
    backgroundColor: theme.colors.primary,
  },
  dayText: {
    fontSize: 16,
    color: theme.colors.textPrimary,
  },
  disabledDayText: {
    color: theme.colors.outline,
  },
  todayText: {
    color: theme.colors.primary,
    fontWeight: 'bold',
  },
  selectedDayText: {
    color: theme.colors.white,
    fontWeight: 'bold',
  },
  classBadge: {
    position: 'absolute',
    bottom: -6,
    backgroundColor: theme.colors.secondaryContainer,
    borderRadius: 8,
    paddingHorizontal: 4,
    paddingVertical: 1,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: theme.colors.surface,
  },
  classBadgeText: {
    fontSize: 9,
    fontWeight: 'bold',
    color: theme.colors.onSecondaryContainer,
  },
  plannedAgendaCard: {
    borderLeftColor: theme.colors.amber,
    backgroundColor: theme.colors.amberSurface,
    borderWidth: 1,
    borderColor: theme.colors.amberBorder,
  },
  timeAmPmPlanned: {
    fontSize: 11,
    color: theme.colors.amber,
    fontWeight: '600',
  },
  timeTextLargePlanned: {
    fontSize: 15,
    fontWeight: 'bold',
    color: theme.colors.amberDark,
    marginTop: 1,
  },
  nameWithStatusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    flexWrap: 'wrap',
  },
  plannedBadge: {
    backgroundColor: theme.colors.amberLight,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  plannedBadgeText: {
    fontSize: 10,
    fontWeight: '700',
    color: theme.colors.amber,
  },
  completedBadge: {
    backgroundColor: theme.colors.successLight,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  completedBadgeText: {
    fontSize: 10,
    fontWeight: '700',
    color: theme.colors.successDark,
  },
  writeActionBtn: {
    backgroundColor: theme.colors.primary,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 6,
    justifyContent: 'center',
    alignItems: 'center',
  },
  writeActionBtnText: {
    fontSize: 11,
    fontWeight: '700',
    color: theme.colors.onPrimary,
  },
  plannedNoteBox: {
    marginTop: 6,
    backgroundColor: theme.colors.errorLight,
    padding: 8,
    borderRadius: 6,
    flexDirection: 'row',
    alignItems: 'center',
  },
  noteBoxIcon: {
    marginRight: 6,
  },
  plannedNoteText: {
    fontSize: 11.5,
    fontWeight: '700',
    color: theme.colors.errorDark,
    flex: 1,
  },
  plannedPromptText: {
    fontSize: 12,
    color: theme.colors.amberText,
    fontStyle: 'italic',
  },
});
