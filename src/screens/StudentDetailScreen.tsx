import React, { useState, useEffect, useLayoutEffect, useRef, useMemo } from 'react';
import {
  StyleSheet,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  KeyboardAvoidingView,
  Keyboard,
  Platform,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNavigation, useRoute, type NavigationAction, type RouteProp } from '@react-navigation/native';
import { Calendar, type DateData } from 'react-native-calendars';
import { Database } from '../database/Database';
import { printStudentProfile, shareStudentProfile } from '../services/PrintService';
import { Feather } from '@expo/vector-icons';
import { useTheme } from '../context/ThemeContext';
import { useToast } from '../components/ToastProvider';
import { getTodayFormatted } from '../utils/dateUtils';
import useKeyboardHeight from '../hooks/useKeyboardHeight';
import StatusBadge from '../components/StatusBadge';
import StudentStatusModal from '../components/modals/StudentStatusModal';
import TimePickerModal from '../components/modals/TimePickerModal';
import RecordPrintModal from '../components/modals/RecordPrintModal';
import ConfirmModal from '../components/ConfirmModal';
import type {
  AppNavigationProp,
  AppTheme,
  DefaultSchedule,
  RootStackParamList,
  Student,
  StudentStatus,
  StudentTerm,
} from '../types';

/**
 * 학생 개인 프로필, 수강 상태(재원/휴회), 정규 수업 일정 및 특이사항을 등록·수정하는 화면 컴포넌트
 * @returns 학생 상세 정보 화면 요소
 */
export default function StudentDetailScreen() {
  const { theme } = useTheme();
  const { showToast } = useToast();
  const styles = useMemo(() => createStyles(theme), [theme]);
  const insets = useSafeAreaInsets();
  const navigation = useNavigation<AppNavigationProp>();
  const route = useRoute<RouteProp<RootStackParamList, 'StudentDetail'>>();
  const { studentId } = route.params ?? {};
  const initialSnapshotRef = useRef<string | null>(null);
  const isSavedRef = useRef(false);
  const [leaveConfirmVisible, setLeaveConfirmVisible] = useState(false);
  const [deleteConfirmVisible, setDeleteConfirmVisible] = useState(false);
  const [pendingRemoveAction, setPendingRemoveAction] = useState<NavigationAction | null>(null);

  const isEditMode = !!studentId;

  // 수강 상태 및 차수 관련 상태
  const [status, setStatus] = useState<StudentStatus>('active'); // 'active' | 'paused'
  const [firstEnrolledDate, setFirstEnrolledDate] = useState(getTodayFormatted());
  const [terms, setTerms] = useState<StudentTerm[]>([]);
  const [currentTermNumber, setCurrentTermNumber] = useState(1);

  // 휴회/재수강 모달 제어 상태
  const [pauseModalVisible, setPauseModalVisible] = useState(false);
  const [pauseEndDate, setPauseEndDate] = useState(getTodayFormatted());
  const [pauseReason, setPauseReason] = useState('');

  const [resumeModalVisible, setResumeModalVisible] = useState(false);
  const [resumeStartDate, setResumeStartDate] = useState(getTodayFormatted());
  const [resumeReason, setResumeReason] = useState('');

  // 학생 데이터 상태 (이름 제외하고 기본값은 빈 문자열)
  const [name, setName] = useState('');
  const [schoolGrade, setSchoolGrade] = useState('');
  const [residentNumber, setResidentNumber] = useState('');
  const [address, setAddress] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [email, setEmail] = useState('');
  const [mobilePhone, setMobilePhone] = useState('');
  const [studyMethod, setStudyMethod] = useState('');

  // 학부모 데이터 상태
  const [parentName, setParentName] = useState('');
  const [parentMobilePhone, setParentMobilePhone] = useState('');

  // 정규 기본 수업 일정 상태 (배열: [{ id, dayOfWeek: 1~7, startTime: '10:00', duration: 60, subject: '' }])
  const [defaultSchedules, setDefaultSchedules] = useState<DefaultSchedule[]>([]);

  // 기타 데이터 상태
  const [notes, setNotes] = useState('');

  // 출력 모달 제어 상태
  const [printModalVisible, setPrintModalVisible] = useState(false);

  // 입회일 달력 및 정규 수업 시간 피커 상태
  const scrollRef = useRef<ScrollView | null>(null);
  const [showEnrolledDatePicker, setShowEnrolledDatePicker] = useState(false);
  const [activeScheduleIdForTime, setActiveScheduleIdForTime] = useState<string | null>(null);
  const { isKeyboardVisible, keyboardHeight } = useKeyboardHeight();

  const scrollContentDynamicStyle = useMemo(() => [
    styles.scrollContent,
    isKeyboardVisible && {
      paddingBottom: Platform.OS === 'android' ? keyboardHeight + 48 : 80,
    },
  ], [styles.scrollContent, isKeyboardVisible, keyboardHeight]);

  const currentSnapshotStr = useMemo(() => JSON.stringify({
    name: name.trim(),
    school_grade: schoolGrade.trim() || null,
    resident_number: residentNumber.trim() || null,
    address: address.trim() || null,
    phone_number: phoneNumber.trim() || null,
    email: email.trim() || null,
    mobile_phone: mobilePhone.trim() || null,
    study_method: studyMethod.trim() || null,
    parent_name: parentName.trim() || null,
    parent_mobile_phone: parentMobilePhone.trim() || null,
    default_schedules: defaultSchedules,
    notes: notes.trim() || null,
    status,
    first_enrolled_date: firstEnrolledDate,
    current_term_number: currentTermNumber,
    terms,
  }), [
    name, schoolGrade, residentNumber, address, phoneNumber, email, mobilePhone,
    studyMethod, parentName, parentMobilePhone, defaultSchedules, notes,
    status, firstEnrolledDate, currentTermNumber, terms,
  ]);

  useEffect(() => {
    if (!isEditMode && initialSnapshotRef.current === null) {
      initialSnapshotRef.current = currentSnapshotStr;
    }
  }, [isEditMode, currentSnapshotStr]);

  const hasUnsavedChanges =
    initialSnapshotRef.current !== null && currentSnapshotStr !== initialSnapshotRef.current;

  useEffect(() => {
    if (!navigation?.addListener) return undefined;
    const unsubscribe = navigation.addListener('beforeRemove', (e) => {
      if (isSavedRef.current || !hasUnsavedChanges) {
        return;
      }
      e.preventDefault();
      setPendingRemoveAction(e.data.action);
      setLeaveConfirmVisible(true);
    });
    return unsubscribe;
  }, [navigation, hasUnsavedChanges]);

  const activeScheduleTime = useMemo(() => {
    if (!activeScheduleIdForTime) return '10:00';
    const found = defaultSchedules.find((s) => s.id === activeScheduleIdForTime);
    return found?.startTime || '10:00';
  }, [activeScheduleIdForTime, defaultSchedules]);

  // 현재 입력 상태 기반 학생 객체
  const getCurrentStudentData = (): Partial<Student> => ({
    name: name.trim(),
    school_grade: schoolGrade.trim() || null,
    resident_number: residentNumber.trim() || null,
    address: address.trim() || null,
    phone_number: phoneNumber.trim() || null,
    email: email.trim() || null,
    mobile_phone: mobilePhone.trim() || null,
    study_method: studyMethod.trim() || null,
    parent_name: parentName.trim() || null,
    parent_mobile_phone: parentMobilePhone.trim() || null,
    default_schedules: defaultSchedules,
    notes: notes.trim() || null,
    status: status,
    first_enrolled_date: firstEnrolledDate,
    current_term_number: currentTermNumber,
    terms: terms,
  });

  // 상단 헤더 우측 인쇄 버튼
  useLayoutEffect(() => {
    if (isEditMode) {
      navigation.setOptions({
        // eslint-disable-next-line react/no-unstable-nested-components
        headerRight: () => (
          <TouchableOpacity
            style={styles.headerRightBtn}
            onPress={() => setPrintModalVisible(true)}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            accessibilityLabel="학생 카드 출력 및 공유"
            accessibilityRole="button"
          >
            <Feather name="printer" size={22} color={theme.colors.primary} />
          </TouchableOpacity>
        ),
      });
    }
  }, [navigation, isEditMode, theme.colors.primary, styles.headerRightBtn]);

  // 입력 자동 포맷팅 핸들러
  const formatPhoneNumber = (text: string): string => {
    const cleaned = text.replace(/[^0-9]/g, '');
    if (cleaned.startsWith('02')) {
      if (cleaned.length <= 2) return cleaned;
      if (cleaned.length <= 5) return cleaned.replace(/(\d{2})(\d{1,3})/, '$1-$2');
      if (cleaned.length <= 9) return cleaned.replace(/(\d{2})(\d{3})(\d{1,4})/, '$1-$2-$3');
      return cleaned.replace(/(\d{2})(\d{4})(\d{1,4})/, '$1-$2-$3');
    }
    if (cleaned.length <= 3) return cleaned;
    if (cleaned.length <= 7) return cleaned.replace(/(\d{3})(\d{1,4})/, '$1-$2');
    return cleaned.replace(/(\d{3})(\d{4})(\d{1,4})/, '$1-$2-$3');
  };

  const handleResidentNumberChange = (text: string): void => {
    const cleaned = text.replace(/[^0-9]/g, '');
    let formatted = cleaned;
    if (cleaned.length > 6) {
      formatted = `${cleaned.slice(0, 6)}-${cleaned.slice(6, 13)}`;
    }
    setResidentNumber(formatted);
  };

  // 기존 데이터 불러오기
  useEffect(() => {
    if (isEditMode && studentId) {
      const fetchStudent = async () => {
        try {
          const student = await Database.getStudentById(studentId);
          if (student) {
            setName(student.name || '');
            setSchoolGrade(student.school_grade || '');
            setResidentNumber(student.resident_number || '');
            setAddress(student.address || '');
            setPhoneNumber(student.phone_number || '');
            setEmail(student.email || '');
            setMobilePhone(student.mobile_phone || '');
            setStudyMethod(student.study_method || '');

            setParentName(student.parent_name || '');
            setParentMobilePhone(student.parent_mobile_phone || '');

            setDefaultSchedules(Array.isArray(student.default_schedules) ? student.default_schedules : []);

            setNotes(student.notes || '');

            // 수강 상태 및 차수(terms) 로드
            const stTerms = Array.isArray(student.terms) && student.terms.length > 0 ? student.terms : [];
            const loadedStatus = student.status || 'active';
            const loadedFirstEnrolled =
              student.first_enrolled_date ||
              student.start_date ||
              stTerms[0]?.start_date ||
              (student.created_at ? student.created_at.split('T')[0] : getTodayFormatted());
            const loadedTermNumber = student.current_term_number || stTerms.length || 1;
            const loadedSchedules = Array.isArray(student.default_schedules) ? student.default_schedules : [];

            setTerms(stTerms);
            setStatus(loadedStatus);
            setFirstEnrolledDate(loadedFirstEnrolled);
            setCurrentTermNumber(loadedTermNumber);

            initialSnapshotRef.current = JSON.stringify({
              name: (student.name || '').trim(),
              school_grade: (student.school_grade || '').trim() || null,
              resident_number: (student.resident_number || '').trim() || null,
              address: (student.address || '').trim() || null,
              phone_number: (student.phone_number || '').trim() || null,
              email: (student.email || '').trim() || null,
              mobile_phone: (student.mobile_phone || '').trim() || null,
              study_method: (student.study_method || '').trim() || null,
              parent_name: (student.parent_name || '').trim() || null,
              parent_mobile_phone: (student.parent_mobile_phone || '').trim() || null,
              default_schedules: loadedSchedules,
              notes: (student.notes || '').trim() || null,
              status: loadedStatus,
              first_enrolled_date: loadedFirstEnrolled,
              current_term_number: loadedTermNumber,
              terms: stTerms,
            });
          }
        } catch (e) {
          console.error('Failed to load student details:', e);
          showToast('학생 정보를 불러오지 못했습니다.', 'error');
        }
      };
      fetchStudent();
    }
  }, [studentId, isEditMode, showToast]);

  // 기본 수업 일정 추가/삭제 헬퍼
  const handleAddDefaultSchedule = (): void => {
    const newSchedule: DefaultSchedule = {
      id: Date.now().toString(),
      dayOfWeek: 1, // 월요일 기본
      startTime: '10:00',
      duration: 60,
      subject: '',
    };
    setDefaultSchedules([...defaultSchedules, newSchedule]);
  };

  const handleRemoveDefaultSchedule = (id: string | undefined): void => {
    setDefaultSchedules(defaultSchedules.filter((s) => s.id !== id));
  };

  const handleUpdateDefaultSchedule = <K extends keyof DefaultSchedule>(
    id: string | undefined,
    field: K,
    value: DefaultSchedule[K]
  ): void => {
    setDefaultSchedules(
      defaultSchedules.map((s) => (s.id === id ? { ...s, [field]: value } : s))
    );
  };

  // 휴회 처리 모달 열기
  const handleOpenPauseModal = () => {
    setPauseEndDate(getTodayFormatted());
    setPauseReason('');
    setPauseModalVisible(true);
  };

  // 재수강 시작 모달 열기
  const handleOpenResumeModal = () => {
    setResumeStartDate(getTodayFormatted());
    const nextTerm = (terms.length || 0) + 1;
    setResumeReason(`${nextTerm}차 재수강`);
    setResumeModalVisible(true);
  };

  // 휴회 확정 저장
  const handleConfirmPause = async () => {
    if (!studentId) return;
    try {
      const updated = await Database.pauseStudentTerm(studentId, {
        endDate: pauseEndDate,
        reason: pauseReason.trim(),
      });
      setStatus('paused');
      setTerms(updated.terms);
      setCurrentTermNumber(updated.current_term_number);
      if (initialSnapshotRef.current) {
        const prev = JSON.parse(initialSnapshotRef.current);
        initialSnapshotRef.current = JSON.stringify({
          ...prev,
          status: 'paused',
          terms: updated.terms,
          current_term_number: updated.current_term_number,
        });
      }
      setPauseModalVisible(false);
      showToast(`${name} 학생이 휴회 처리되었습니다.`, 'success');
    } catch (e) {
      console.error('Failed to pause student:', e);
      showToast('휴회 처리에 실패했습니다.', 'error');
    }
  };

  // 재수강 확정 저장
  const handleConfirmResume = async () => {
    if (!studentId) return;
    try {
      const updated = await Database.resumeStudentTerm(studentId, {
        startDate: resumeStartDate,
        reason: resumeReason.trim(),
      });
      setStatus('active');
      setTerms(updated.terms);
      setCurrentTermNumber(updated.current_term_number);
      if (initialSnapshotRef.current) {
        const prev = JSON.parse(initialSnapshotRef.current);
        initialSnapshotRef.current = JSON.stringify({
          ...prev,
          status: 'active',
          terms: updated.terms,
          current_term_number: updated.current_term_number,
        });
      }
      setResumeModalVisible(false);
      showToast(`${name} 학생의 재수강이 시작되었습니다.`, 'success');
    } catch (e) {
      console.error('Failed to resume student:', e);
      showToast('재수강 처리에 실패했습니다.', 'error');
    }
  };

  // 저장 처리
  const handleSave = async () => {
    if (!name.trim()) {
      showToast('학생 이름은 필수 항목입니다.', 'warning');
      return;
    }

    const studentData: Omit<Student, 'id'> = {
      name: name.trim(),
      school_grade: schoolGrade.trim() || null,
      resident_number: residentNumber.trim() || null,
      address: address.trim() || null,
      phone_number: phoneNumber.trim() || null,
      email: email.trim() || null,
      mobile_phone: mobilePhone.trim() || null,
      study_method: studyMethod.trim() || null,
      parent_name: parentName.trim() || null,
      parent_mobile_phone: parentMobilePhone.trim() || null,
      default_schedules: defaultSchedules,
      notes: notes.trim() || null,
      status: status,
      first_enrolled_date: firstEnrolledDate,
      current_term_number: currentTermNumber,
      terms:
        terms.length > 0
          ? terms
          : [
              {
                term_number: 1,
                start_date: firstEnrolledDate,
                end_date: null,
                status: status,
                reason: '최초 등록',
              },
            ],
    };

    try {
      if (isEditMode && studentId) {
        await Database.updateStudent(studentId, studentData);
        isSavedRef.current = true;
        showToast('학생 정보가 수정되었습니다.', 'success');
        navigation.goBack();
      } else {
        await Database.addStudent(studentData);
        isSavedRef.current = true;
        showToast('새로운 학생이 등록되었습니다.', 'success');
        navigation.goBack();
      }
    } catch (e) {
      console.error('Failed to save student:', e);
      showToast('학생 정보를 저장하는 도중 오류가 발생했습니다.', 'error');
    }
  };

  // 삭제 처리
  const handleDelete = (): void => {
    setDeleteConfirmVisible(true);
  };

  const executeDelete = async (): Promise<void> => {
    setDeleteConfirmVisible(false);
    if (!studentId) return;
    try {
      await Database.deleteStudent(studentId);
      isSavedRef.current = true;
      showToast('학생 정보가 삭제되었습니다.', 'info');
      navigation.goBack();
    } catch (e) {
      console.error('Failed to delete student:', e);
      showToast('삭제하는 동안 오류가 발생했습니다.', 'error');
    }
  };

  return (
    <SafeAreaView style={styles.container} edges={['bottom']}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.keyboardAvoid}
      >
        <ScrollView
          ref={scrollRef}
          contentContainerStyle={scrollContentDynamicStyle}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="on-drag"
        >

          {/* 수강 상태 및 차수(Terms) 이력 */}
          <View style={styles.sectionHeaderRow}>
            <View style={styles.sectionHeaderLeft}>
              <Feather name="award" size={16} color={theme.colors.primary} style={styles.sectionIcon} />
              <Text style={styles.sectionTitle}>수강 상태 및 차수 이력</Text>
            </View>
            <StatusBadge
              status={status === 'paused' ? 'paused' : 'active'}
              label={status === 'paused' ? '휴회중' : `${currentTermNumber}차 수강중`}
              size="md"
            />
          </View>

          <View style={styles.cardContainer}>
            {/* 상태 배너 및 빠른 변경 버튼 */}
            <View style={styles.statusActionRow}>
              <View style={styles.statusActionInfo}>
                <Text style={styles.statusTitle}>
                  {status === 'paused' ? '현재 휴회 상태입니다' : `현재 ${currentTermNumber}차 수강 진행 중입니다`}
                </Text>
                <Text style={styles.statusSubtitle}>
                  {isEditMode
                    ? status === 'paused'
                      ? '새 학기/새 차수로 복귀 시 [재수강 시작]을 누르세요'
                      : '수강을 잠시 쉴 경우 [휴회 처리]를 누르세요'
                    : '신규 등록 시 초기 수강 상태(재원/휴회)를 전환할 수 있습니다'}
                </Text>
              </View>
              {isEditMode ? (
                status === 'paused' ? (
                  <TouchableOpacity
                    style={[styles.statusToggleBtn, styles.statusToggleResumeBtn]}
                    onPress={handleOpenResumeModal}
                  >
                    <Feather name="play" size={13} color={theme.colors.onPrimary} style={styles.statusToggleBtnIcon} />
                  <Text style={styles.statusToggleBtnText}>재수강 시작</Text>
                </TouchableOpacity>
              ) : (
                <TouchableOpacity
                  style={[styles.statusToggleBtn, styles.statusTogglePauseBtn]}
                  onPress={handleOpenPauseModal}
                >
                  <Feather name="pause" size={13} color={theme.colors.onPrimary} style={styles.statusToggleBtnIcon} />
                  <Text style={styles.statusToggleBtnText}>휴회 처리</Text>
                </TouchableOpacity>
              )
            ) : (
              <TouchableOpacity
                style={[
                  styles.statusToggleBtn,
                  status === 'paused' ? styles.statusToggleResumeBtn : styles.statusTogglePauseBtn,
                ]}
                onPress={() => setStatus((prev) => (prev === 'paused' ? 'active' : 'paused'))}
                accessibilityRole="button"
                accessibilityLabel="초기 수강 상태 전환"
              >
                <Feather
                  name={status === 'paused' ? 'play' : 'pause'}
                  size={13}
                  color={theme.colors.onPrimary}
                  style={styles.statusToggleBtnIcon}
                />
                  <Text style={styles.statusToggleBtnText}>
                    {status === 'paused' ? '재원으로 변경' : '휴회로 변경'}
                  </Text>
                </TouchableOpacity>
              )}
            </View>

            {/* 수강 시작일 (입회일) 선택 */}
            <View style={styles.inputGroup}>
              <Text style={styles.label}>최초 수강 시작일 (입회일)</Text>
              <TouchableOpacity
                style={[
                  styles.input,
                  styles.dateSelectorBtn,
                  showEnrolledDatePicker && styles.dateSelectorBtnActive,
                ]}
                onPress={() => {
                  Keyboard.dismiss();
                  setShowEnrolledDatePicker(!showEnrolledDatePicker);
                }}
              >
                <View style={styles.dateSelectorLeft}>
                  <Feather name="calendar" size={16} color={theme.colors.primary} style={styles.dateSelectorIcon} />
                  <Text style={styles.dateSelectorText}>
                    {firstEnrolledDate || 'YYYY-MM-DD'}
                  </Text>
                </View>
                <Feather
                  name={showEnrolledDatePicker ? 'chevron-up' : 'chevron-down'}
                  size={18}
                  color={theme.colors.textSecondary}
                />
              </TouchableOpacity>

              {showEnrolledDatePicker && (
                <View style={styles.inlineCalendar}>
                  <Calendar
                    key={theme.isDark ? 'dark' : 'light'}
                    current={firstEnrolledDate || undefined}
                    markedDates={firstEnrolledDate ? { [firstEnrolledDate]: { selected: true } } : undefined}
                    onDayPress={(day: DateData) => {
                      setFirstEnrolledDate(day.dateString);
                      setShowEnrolledDatePicker(false);
                    }}
                    theme={{
                      backgroundColor: theme.colors.cardBg,
                      calendarBackground: theme.colors.cardBg,
                      dayTextColor: theme.colors.textPrimary,
                      textDisabledColor: theme.colors.outline,
                      monthTextColor: theme.colors.textPrimary,
                      textSectionTitleColor: theme.colors.textSecondary,
                      selectedDayBackgroundColor: theme.colors.primary,
                      selectedDayTextColor: theme.colors.onPrimary,
                      todayTextColor: theme.colors.primary,
                      arrowColor: theme.colors.primary,
                    }}
                  />
                </View>
              )}
            </View>

            {/* 수강 차수 이력 목록 */}
            {terms.length > 0 && (
              <View style={styles.termsHistoryContainer}>
                <Text style={styles.termsHistoryLabel}>수강 차수(Terms) 이력</Text>
                {terms.map((t, idx) => (
                  <View key={idx} style={styles.termItemCard}>
                    <View style={styles.termItemHeader}>
                      <View style={styles.termBadge}>
                        <Text style={styles.termBadgeText}>{`${t.term_number || idx + 1}차`}</Text>
                      </View>
                      <Text style={styles.termPeriodText}>
                        {`${t.start_date || '-'} ~ ${t.end_date ? t.end_date : '현재 진행중'}`}
                      </Text>
                      <View
                        style={[
                          styles.termStatusChip,
                          t.status === 'paused' ? styles.termChipPaused : styles.termChipActive,
                        ]}
                      >
                        <Text
                          style={[
                            styles.termStatusChipText,
                            t.status === 'paused' ? styles.termChipTextPaused : styles.termChipTextActive,
                          ]}
                        >
                          {t.status === 'paused' ? '휴회' : '수강'}
                        </Text>
                      </View>
                    </View>
                    {t.reason ? (
                      <Text style={styles.termReasonText}>{`사유: ${t.reason}`}</Text>
                    ) : null}
                  </View>
                ))}
              </View>
            )}
          </View>

          {/* 학생 기본 정보 */}
          <View style={[styles.sectionHeaderRow, styles.sectionHeaderMargin]}>
            <View style={styles.sectionHeaderLeft}>
              <Feather name="user" size={16} color={theme.colors.primary} style={styles.sectionIcon} />
              <Text style={styles.sectionTitle}>학생 기본 정보</Text>
            </View>
            {isEditMode && (
              <View style={styles.headerBtnGroup}>
                <TouchableOpacity
                  style={styles.viewRecordHeaderBtn}
                  onPress={() => navigation.navigate('ClassRecord', { studentId })}
                  accessibilityRole="button"
                  accessibilityLabel="학생 수업일지 보기"
                >
                  <Feather name="book-open" size={14} color={theme.colors.primary} style={styles.headerBtnIcon} />
                  <Text style={styles.viewRecordHeaderBtnText}>수업일지</Text>
                </TouchableOpacity>
              </View>
            )}
          </View>

          <View style={styles.cardContainer}>
            <View style={styles.inputGroup}>
              <Text style={styles.label}>이름 <Text style={styles.required}>*</Text></Text>
              <TextInput
                style={styles.input}
                value={name}
                onChangeText={setName}
                placeholder="이름을 입력하세요"
                placeholderTextColor={theme.colors.placeholder}
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>학교 및 학년</Text>
              <TextInput
                style={styles.input}
                value={schoolGrade}
                onChangeText={setSchoolGrade}
                placeholder="예: 서초초 3학년"
                placeholderTextColor={theme.colors.placeholder}
              />
            </View>
            <View style={styles.inputGroup}>
              <Text style={styles.label}>주민등록번호</Text>
              <TextInput
                style={styles.input}
                value={residentNumber}
                onChangeText={handleResidentNumberChange}
                placeholder="###### - #######"
                placeholderTextColor={theme.colors.placeholder}
                keyboardType="numbers-and-punctuation"
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>주소</Text>
              <TextInput
                style={[styles.input, styles.textArea]}
                value={address}
                onChangeText={setAddress}
                placeholder="거주지 주소를 상세히 입력하세요"
                placeholderTextColor={theme.colors.placeholder}
                multiline={true}
                numberOfLines={2}
                textAlignVertical="top"
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>전화번호</Text>
              <TextInput
                style={styles.input}
                value={phoneNumber}
                onChangeText={(text) => setPhoneNumber(formatPhoneNumber(text))}
                placeholder="02-000-0000"
                placeholderTextColor={theme.colors.placeholder}
                keyboardType="phone-pad"
              />
            </View>
            <View style={styles.inputGroup}>
              <Text style={styles.label}>휴대전화</Text>
              <TextInput
                style={styles.input}
                value={mobilePhone}
                onChangeText={(text) => setMobilePhone(formatPhoneNumber(text))}
                placeholder="010-0000-0000"
                placeholderTextColor={theme.colors.placeholder}
                keyboardType="phone-pad"
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>이메일</Text>
              <TextInput
                style={styles.input}
                value={email}
                onChangeText={setEmail}
                placeholder="example@studio.com"
                placeholderTextColor={theme.colors.placeholder}
                keyboardType="email-address"
                autoCapitalize="none"
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>학습 방법</Text>
              <View style={styles.toggleContainer}>
                <TouchableOpacity
                  style={[styles.toggleBtn, studyMethod === '방문' && styles.toggleBtnActive]}
                  onPress={() => setStudyMethod('방문')}
                >
                  <Text style={[styles.toggleBtnText, studyMethod === '방문' && styles.toggleBtnTextActive]}>방문</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.toggleBtn, studyMethod === '센터' && styles.toggleBtnActive]}
                  onPress={() => setStudyMethod('센터')}
                >
                  <Text style={[styles.toggleBtnText, studyMethod === '센터' && styles.toggleBtnTextActive]}>센터</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>

          {/* 학부모 정보 */}
          <View style={[styles.sectionHeader, styles.sectionHeaderMargin]}>
            <Feather name="users" size={16} color={theme.colors.primary} style={styles.sectionIcon} />
            <Text style={styles.sectionTitle}>학부모 정보</Text>
          </View>

          <View style={styles.cardContainer}>
            <View style={styles.inputGroup}>
              <Text style={styles.label}>성함</Text>
              <TextInput
                style={styles.input}
                value={parentName}
                onChangeText={setParentName}
                placeholder="학부모 성함"
                placeholderTextColor={theme.colors.placeholder}
              />
            </View>
            <View style={styles.inputGroup}>
              <Text style={styles.label}>휴대전화</Text>
              <TextInput
                style={styles.input}
                value={parentMobilePhone}
                onChangeText={(text) => setParentMobilePhone(formatPhoneNumber(text))}
                placeholder="010-0000-0000"
                placeholderTextColor={theme.colors.placeholder}
                keyboardType="phone-pad"
              />
            </View>
          </View>

          {/* 정규 기본 수업 일정 (주간 시간표 자동 배치용) */}
          <View style={[styles.sectionHeaderRow, styles.sectionHeaderMargin]}>
            <View style={styles.sectionHeaderLeft}>
              <Feather name="calendar" size={16} color={theme.colors.primary} style={styles.sectionIcon} />
              <Text style={styles.sectionTitle}>정규 수업 일정 (주간 시간표)</Text>
            </View>
            <TouchableOpacity
              style={styles.addSchedBtn}
              onPress={handleAddDefaultSchedule}
            >
              <Feather name="plus" size={14} color={theme.colors.primary} />
              <Text style={styles.addSchedBtnText}>시간 추가</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.schedListContainer}>
            {defaultSchedules.length === 0 ? (
              <View style={styles.emptySchedBox}>
                <Text style={styles.emptySchedText}>등록된 기본 수업 일정이 없습니다.</Text>
                <Text style={styles.emptySchedSubText}>위 '+ 시간 추가' 버튼을 눌러 정규 수업 요일/시간을 등록하시면 매주 주간 시간표가 자동 완성됩니다.</Text>
              </View>
            ) : (
              defaultSchedules.map((sched, idx) => (
                <View key={sched.id || idx} style={styles.schedCard}>
                  {/* 요일 선택 바 */}
                  <View style={styles.schedDayRow}>
                    {[
                      { label: '월', val: 1 },
                      { label: '화', val: 2 },
                      { label: '수', val: 3 },
                      { label: '목', val: 4 },
                      { label: '금', val: 5 },
                      { label: '토', val: 6 },
                      { label: '일', val: 7 },
                    ].map((d) => (
                      <TouchableOpacity
                        key={d.val}
                        style={[
                          styles.dayPill,
                          sched.dayOfWeek === d.val && styles.dayPillActive,
                        ]}
                        onPress={() => handleUpdateDefaultSchedule(sched.id, 'dayOfWeek', d.val)}
                      >
                        <Text
                          style={[
                            styles.dayPillText,
                            sched.dayOfWeek === d.val && styles.dayPillTextActive,
                          ]}
                        >
                          {d.label}
                        </Text>
                      </TouchableOpacity>
                    ))}
                    <TouchableOpacity
                      style={styles.schedDeleteBtn}
                      onPress={() => handleRemoveDefaultSchedule(sched.id)}
                    >
                      <Feather name="trash-2" size={15} color={theme.colors.error} />
                    </TouchableOpacity>
                  </View>

                  {/* 시간 및 과목 입력 */}
                  <View style={styles.schedInputRow}>
                    <View style={styles.schedInputColSmall}>
                      <Text style={styles.schedInputLabel}>시작 시간</Text>
                      <TouchableOpacity
                        style={styles.schedTimeSelectorBtn}
                        onPress={() => {
                          Keyboard.dismiss();
                          setActiveScheduleIdForTime(sched.id ?? null);
                        }}
                      >
                        <View style={styles.schedTimeLeft}>
                          <Feather name="clock" size={13} color={theme.colors.primary} style={styles.schedTimeIcon} />
                          <Text style={styles.schedTimeSelectorText}>
                            {sched.startTime || '10:00'}
                          </Text>
                        </View>
                        <Feather name="chevron-down" size={14} color={theme.colors.primary} />
                      </TouchableOpacity>
                    </View>
                    <View style={styles.schedInputColLarge}>
                      <Text style={styles.schedInputLabel}>수업 과목/내용</Text>
                      <TextInput
                        style={styles.schedInput}
                        value={sched.subject || ''}
                        onChangeText={(val) => handleUpdateDefaultSchedule(sched.id, 'subject', val)}
                        onFocus={() => {
                          if (idx !== defaultSchedules.length - 1) return;
                          setTimeout(() => {
                            scrollRef.current?.scrollToEnd({ animated: true });
                          }, 150);
                        }}
                        placeholder="예: 파이썬, C언어, 자바"
                        placeholderTextColor={theme.colors.placeholder}
                      />
                    </View>
                  </View>
                </View>
              ))
            )}
          </View>

          {/* 기타 사항 */}
          <View style={[styles.sectionHeader, styles.sectionHeaderMargin]}>
            <Feather name="file-text" size={16} color={theme.colors.primary} style={styles.sectionIcon} />
            <Text style={styles.sectionTitle}>기타 사항</Text>
          </View>

          <View style={styles.notesContainer}>
            <TextInput
              style={styles.notesInput}
              value={notes}
              onChangeText={setNotes}
              onFocus={() => {
                setTimeout(() => {
                  scrollRef.current?.scrollToEnd({ animated: true });
                }, 150);
              }}
              placeholder="학생에 대한 특이사항이나 수업 참고 내용을 입력하세요"
              placeholderTextColor={theme.colors.placeholder}
              multiline={true}
              numberOfLines={4}
              textAlignVertical="top"
            />
          </View>

          {/* 오프라인 테마 배너 카드 */}
          <View style={styles.bannerCard}>
            <View style={styles.bannerIconWrap}>
              <Feather name="award" size={22} color={theme.colors.primary} />
            </View>
            <View style={styles.bannerTextWrap}>
              <Text style={styles.bannerTitle}>기록은 성장의 밑거름입니다.</Text>
              <Text style={styles.bannerSubtitle}>학생의 배움과 성장을 차곡차곡 기록해보세요.</Text>
            </View>
          </View>

        </ScrollView>

        {/* Fixed Bottom Actions (키보드 노출 시 입력 영역 확보를 위해 자동 숨김) */}
        {!isKeyboardVisible && (
          <View style={[styles.bottomFixedBar, { paddingBottom: Math.max(insets.bottom + 20, Platform.OS === 'ios' ? 48 : 36) }]}>
            <View style={styles.bottomActionsContainer}>
              <TouchableOpacity
                style={styles.saveButton}
                onPress={handleSave}
              >
                <Feather name="save" size={18} color={theme.colors.onPrimary} />
                <Text style={styles.saveButtonText}>저장하기</Text>
              </TouchableOpacity>

              {isEditMode && (
                <TouchableOpacity
                  style={styles.deleteButton}
                  onPress={handleDelete}
                >
                  <Feather name="trash-2" size={16} color={theme.colors.error} />
                  <Text style={styles.deleteButtonText}>학생 정보 삭제</Text>
                </TouchableOpacity>
              )}
            </View>
          </View>
        )}

        {/* 학생 카드 출력 모달 (프린터 인쇄 vs PDF 공유) */}
        <RecordPrintModal
          visible={printModalVisible}
          onClose={() => setPrintModalVisible(false)}
          printType="student"
          student={getCurrentStudentData()}
          onPrintStudent={async (targetStudent) => {
            await printStudentProfile(targetStudent);
          }}
          onShareStudent={async (targetStudent) => {
            await shareStudentProfile(targetStudent);
          }}
        />

        {/* 미저장 변경사항 이탈 확인 모달 */}
        <ConfirmModal
          visible={leaveConfirmVisible}
          title="저장하지 않고 나가기"
          message={'저장하지 않은 변경사항이 있습니다.\n저장하지 않고 화면을 나가시겠습니까?'}
          confirmText="나가기"
          cancelText="계속 작성"
          isDestructive={true}
          onConfirm={() => {
            setLeaveConfirmVisible(false);
            isSavedRef.current = true;
            if (pendingRemoveAction) {
              navigation.dispatch(pendingRemoveAction);
            } else {
              navigation.goBack();
            }
          }}
          onCancel={() => {
            setLeaveConfirmVisible(false);
            setPendingRemoveAction(null);
          }}
        />

        {/* 학생 삭제 확인 모달 */}
        <ConfirmModal
          visible={deleteConfirmVisible}
          title="학생 삭제"
          message={`정말로 ${name || '이'} 학생을 삭제하시겠습니까?\n(해당 학생의 수업 기록도 모두 삭제됩니다.)`}
          confirmText="삭제"
          cancelText="취소"
          isDestructive={true}
          onConfirm={executeDelete}
          onCancel={() => setDeleteConfirmVisible(false)}
        />

        {/* 휴회 처리 입력 모달 */}
        <StudentStatusModal
          visible={pauseModalVisible}
          type="pause"
          studentName={name}
          date={pauseEndDate}
          onDateChange={setPauseEndDate}
          reason={pauseReason}
          onReasonChange={setPauseReason}
          onConfirm={handleConfirmPause}
          onClose={() => setPauseModalVisible(false)}
        />

        {/* 재수강 시작 입력 모달 */}
        <StudentStatusModal
          visible={resumeModalVisible}
          type="resume"
          studentName={name}
          date={resumeStartDate}
          onDateChange={setResumeStartDate}
          reason={resumeReason}
          onReasonChange={setResumeReason}
          onConfirm={handleConfirmResume}
          onClose={() => setResumeModalVisible(false)}
        />

        {/* 정규 수업 시작 시간 선택 모달 */}
        <TimePickerModal
          visible={Boolean(activeScheduleIdForTime)}
          time={activeScheduleTime}
          title="정규 수업 시작 시간 선택"
          onSelectTime={(newTime) => {
            if (activeScheduleIdForTime) {
              handleUpdateDefaultSchedule(activeScheduleIdForTime, 'startTime', newTime);
            }
          }}
          onClose={() => setActiveScheduleIdForTime(null)}
        />

      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const createStyles = (theme: AppTheme) => StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.surfaceVariant,
  },
  headerRightBtn: {
    marginRight: 16,
    padding: 4,
  },
  keyboardAvoid: {
    flex: 1,
  },
  scrollContent: {
    padding: theme.spacing.lg,
    paddingBottom: 160,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  sectionHeaderLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  headerBtnGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  printHeaderBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.colors.infoSurface,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: theme.roundness,
    borderWidth: 1,
    borderColor: theme.colors.infoBorder,
  },
  printHeaderBtnText: {
    fontSize: 13,
    fontWeight: 'bold',
    color: theme.colors.primary,
  },
  viewRecordHeaderBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.colors.secondaryContainer,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: theme.roundness,
  },
  viewRecordHeaderBtnText: {
    fontSize: 13,
    fontWeight: 'bold',
    color: theme.colors.primary,
  },
  sectionIcon: {
    marginRight: 8,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: theme.colors.textPrimary,
  },
  cardContainer: {
    backgroundColor: theme.colors.cardBg,
    borderRadius: theme.roundness,
    padding: theme.spacing.lg,
    shadowColor: theme.colors.shadowColor,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  row: {
    flexDirection: 'row',
  },
  inputGroup: {
    marginBottom: 16,
  },
  label: {
    fontSize: 13,
    fontWeight: 'bold',
    color: theme.colors.textSecondary,
    marginBottom: 8,
  },
  required: {
    color: theme.colors.error,
  },
  input: {
    backgroundColor: theme.colors.inputBg,
    borderRadius: theme.roundness,
    borderWidth: 1,
    borderColor: theme.colors.outline,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 14,
    color: theme.colors.textPrimary,
    minHeight: 44,
  },
  textArea: {
    minHeight: 80,
    paddingTop: 12,
  },
  toggleContainer: {
    flexDirection: 'row',
    backgroundColor: theme.colors.secondaryContainer,
    borderRadius: 9999,
    padding: 4,
    maxWidth: 240,
  },
  toggleBtn: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: 9999,
    alignItems: 'center',
  },
  toggleBtnActive: {
    backgroundColor: theme.colors.cardBg,
    shadowColor: theme.colors.shadowColor,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 1,
  },
  toggleBtnText: {
    fontSize: 14,
    fontWeight: '600',
    color: theme.colors.textSecondary,
  },
  toggleBtnTextActive: {
    color: theme.colors.primary,
  },
  notesContainer: {
    backgroundColor: theme.colors.white,
    borderRadius: theme.roundness,
    overflow: 'hidden',
    shadowColor: theme.colors.shadowColor,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
    borderLeftWidth: 4,
    borderLeftColor: theme.colors.primary,
    minHeight: 120,
  },
  notesInput: {
    flex: 1,
    padding: 16,
    fontSize: 14,
    color: theme.colors.textPrimary,
  },
  bannerCard: {
    marginTop: 24,
    marginBottom: 16,
    padding: 18,
    borderRadius: theme.roundness,
    backgroundColor: theme.colors.secondaryContainer,
    borderWidth: 1,
    borderColor: theme.colors.outline,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  bannerIconWrap: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: theme.colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bannerTextWrap: {
    flex: 1,
  },
  bannerTitle: {
    fontSize: 15,
    fontWeight: 'bold',
    color: theme.colors.onSecondaryContainer || theme.colors.textPrimary,
    marginBottom: 3,
  },
  bannerSubtitle: {
    fontSize: 12,
    color: theme.colors.textSecondary,
  },
  bottomFixedBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: theme.colors.bottomBarBg,
    borderTopWidth: 1,
    borderTopColor: theme.colors.bottomBarBorder,
    paddingHorizontal: 20,
    paddingTop: 16,
    zIndex: 40,
  },
  bottomActionsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  saveButton: {
    flex: 1,
    backgroundColor: theme.colors.primary,
    height: 52,
    borderRadius: 9999,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: theme.colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 4,
  },
  saveButtonText: {
    color: theme.colors.onPrimary,
    fontWeight: 'bold',
    fontSize: 16,
  },
  deleteButton: {
    paddingHorizontal: 16,
    height: 52,
    backgroundColor: theme.colors.errorSubtleBg,
    borderRadius: 9999,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  deleteButtonText: {
    color: theme.colors.error,
    fontWeight: 'bold',
    fontSize: 14,
  },
  headerBtnIcon: {
    marginRight: 4,
  },
  sectionHeaderMargin: {
    marginTop: 24,
  },
  addSchedBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.colors.surfaceVariant,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    gap: 4,
  },
  addSchedBtnText: {
    fontSize: 12,
    fontWeight: '700',
    color: theme.colors.primary,
  },
  schedListContainer: {
    marginTop: 10,
    gap: 10,
  },
  emptySchedBox: {
    backgroundColor: theme.colors.white,
    padding: 16,
    borderRadius: theme.roundness,
    borderWidth: 1,
    borderColor: theme.colors.outline + '40',
    borderStyle: 'dashed',
    alignItems: 'center',
  },
  emptySchedText: {
    fontSize: 13,
    fontWeight: '600',
    color: theme.colors.textSecondary,
    marginBottom: 4,
  },
  emptySchedSubText: {
    fontSize: 11,
    color: theme.colors.outline,
    textAlign: 'center',
    lineHeight: 16,
  },
  schedCard: {
    backgroundColor: theme.colors.white,
    padding: 14,
    borderRadius: theme.roundness,
    borderWidth: 1,
    borderColor: theme.colors.surfaceVariant,
    shadowColor: theme.colors.shadowColor,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 1,
  },
  schedDayRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  dayPill: {
    width: 34,
    height: 32,
    borderRadius: 6,
    backgroundColor: theme.colors.surfaceVariant + '70',
    alignItems: 'center',
    justifyContent: 'center',
  },
  dayPillActive: {
    backgroundColor: theme.colors.primary,
  },
  dayPillText: {
    fontSize: 12,
    fontWeight: '600',
    color: theme.colors.textSecondary,
  },
  dayPillTextActive: {
    color: theme.colors.onPrimary,
    fontWeight: 'bold',
  },
  schedDeleteBtn: {
    padding: 6,
  },
  schedInputRow: {
    flexDirection: 'row',
    gap: 10,
  },
  schedInputColSmall: {
    width: 105,
  },
  schedInputColLarge: {
    flex: 1,
  },
  schedInputLabel: {
    fontSize: 11,
    fontWeight: '600',
    color: theme.colors.textSecondary,
    marginBottom: 4,
  },
  schedInput: {
    backgroundColor: theme.colors.surfaceVariant + '40',
    borderWidth: 1,
    borderColor: theme.colors.outline + '40',
    borderRadius: 6,
    paddingHorizontal: 10,
    paddingVertical: 6,
    fontSize: 13,
    color: theme.colors.textPrimary,
  },
  schedTimeSelectorBtn: {
    minHeight: 44,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: theme.colors.surfaceVariant + '50',
    borderWidth: 1,
    borderColor: theme.colors.outline + '40',
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 7,
  },
  schedTimeLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  schedTimeIcon: {
    marginRight: 5,
  },
  schedTimeSelectorText: {
    fontSize: 13,
    fontWeight: '700',
    color: theme.colors.textPrimary,
  },
  dateSelectorBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  dateSelectorLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  dateSelectorIcon: {
    marginRight: 8,
  },
  dateSelectorBtnActive: {
    borderColor: theme.colors.primary,
    backgroundColor: theme.colors.secondaryContainer + '40',
  },
  dateSelectorText: {
    fontSize: 14,
    fontWeight: '600',
    color: theme.colors.textPrimary,
  },
  inlineCalendar: {
    marginTop: 8,
    borderWidth: 1,
    borderColor: theme.colors.secondaryContainer,
    borderRadius: theme.roundness,
    overflow: 'hidden',
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  statusBadgeActive: {
    backgroundColor: theme.colors.infoSurface,
    borderWidth: 1,
    borderColor: theme.colors.infoBorder,
  },
  statusBadgePaused: {
    backgroundColor: theme.colors.surfaceVariant,
    borderWidth: 1,
    borderColor: theme.colors.outline,
  },
  statusBadgeText: {
    fontSize: 12,
    fontWeight: '700',
  },
  statusBadgeTextActive: {
    color: theme.colors.infoDark,
  },
  statusBadgeTextPaused: {
    color: theme.colors.textSecondary,
  },
  statusActionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: theme.colors.surfaceVariant + '60',
    padding: 12,
    borderRadius: 10,
    marginBottom: 16,
  },
  statusActionInfo: {
    flex: 1,
    marginRight: 10,
  },
  statusTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: theme.colors.textPrimary,
    marginBottom: 2,
  },
  statusSubtitle: {
    fontSize: 11.5,
    color: theme.colors.textSecondary,
    lineHeight: 16,
  },
  statusToggleBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
  },
  statusToggleResumeBtn: {
    backgroundColor: theme.colors.success,
  },
  statusTogglePauseBtn: {
    backgroundColor: theme.colors.warning,
  },
  statusToggleBtnIcon: {
    marginRight: 4,
  },
  statusToggleBtnText: {
    fontSize: 12,
    fontWeight: 'bold',
    color: theme.colors.onPrimary,
  },
  termsHistoryContainer: {
    marginTop: 10,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: theme.colors.surfaceVariant,
  },
  termsHistoryLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: theme.colors.textPrimary,
    marginBottom: 8,
  },
  termItemCard: {
    backgroundColor: theme.colors.surfaceVariant + '40',
    borderRadius: 8,
    padding: 10,
    marginBottom: 6,
    borderWidth: 1,
    borderColor: theme.colors.outline + '30',
  },
  termItemHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  termBadge: {
    backgroundColor: theme.colors.primary,
    borderRadius: 4,
    paddingHorizontal: 6,
    paddingVertical: 2,
    marginRight: 8,
  },
  termBadgeText: {
    color: theme.colors.onPrimary,
    fontSize: 11,
    fontWeight: 'bold',
  },
  termPeriodText: {
    flex: 1,
    fontSize: 13,
    fontWeight: '600',
    color: theme.colors.textPrimary,
  },
  termStatusChip: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  termChipActive: {
    backgroundColor: theme.colors.successLight,
  },
  termChipPaused: {
    backgroundColor: theme.colors.surfaceVariant,
  },
  termStatusChipText: {
    fontSize: 11,
    fontWeight: '700',
  },
  termChipTextActive: {
    color: theme.colors.successDark,
  },
  termChipTextPaused: {
    color: theme.colors.textSecondary,
  },
  termReasonText: {
    fontSize: 11.5,
    color: theme.colors.textSecondary,
    marginTop: 4,
    paddingLeft: 4,
  },
});
