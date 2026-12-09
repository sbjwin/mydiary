import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import {
  Modal,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  KeyboardAvoidingView,
  Keyboard,
  Platform,
  StyleSheet,
} from 'react-native';
import { Feather } from '@expo/vector-icons';
import { useTheme } from '../../context/ThemeContext';
import { theme as defaultTheme } from '../../theme';
import useKeyboardHeight from '../../hooks/useKeyboardHeight';
import TimePickerModal from './TimePickerModal';
import StudentPickerModal from './StudentPickerModal';
import type { ClassRecord, ScheduleItem, Student } from '../../types/models';
import type { AppTheme } from '../../types/theme';

const DEFAULT_DAY_LABELS = ['월', '화', '수', '목', '금', '토', '일'] as const;

export interface ScheduleEditModalProps {
  visible: boolean;
  onClose: () => void;
  selectedItem?: ScheduleItem | null;
  dayLabels?: readonly string[];
  students?: Student[];
  formStudentName?: string;
  formDayOfWeek?: number;
  formStartTime?: string;
  formSubject?: string;
  formAddress?: string;
  formPhoneInfo?: string;
  formStatusNote?: string;
  onChangeSubject?: (text: string) => void;
  onChangeAddress?: (text: string) => void;
  onChangePhoneInfo?: (text: string) => void;
  onChangeStatusNote?: (text: string) => void;
  onChangeStartTime?: (time: string) => void;
  onSelectDay?: (dayOfWeek: number) => void;
  onSelectStudent?: (student: Student) => void;
  onSave?: () => void;
  onDelete?: () => void;
  matchedRecord?: ClassRecord | null;
  onGoToClassRecord?: () => void;
}

/**
 * 주간 수업 일정 추가·편집, 학생 검색 선택, 시작 시간 선택 통합 모달 컴포넌트
 */
export default function ScheduleEditModal({
  visible,
  onClose,
  selectedItem = null,
  dayLabels = DEFAULT_DAY_LABELS,
  students = [],
  formStudentName = '',
  formDayOfWeek = 1,
  formStartTime = '10:00',
  formSubject = '',
  formAddress = '',
  formPhoneInfo = '',
  formStatusNote = '',
  onChangeSubject,
  onChangeAddress,
  onChangePhoneInfo,
  onChangeStatusNote,
  onChangeStartTime,
  onSelectDay,
  onSelectStudent,
  onSave,
  onDelete,
  matchedRecord = null,
  onGoToClassRecord,
}: ScheduleEditModalProps) {
  const { theme: activeTheme } = useTheme();
  const theme = activeTheme || defaultTheme;
  const styles = useMemo(() => createStyles(theme), [theme]);

  const [studentPickerVisible, setStudentPickerVisible] = useState(false);
  const [timePickerVisible, setTimePickerVisible] = useState(false);

  const editModalScrollRef = useRef<ScrollView | null>(null);
  const focusedModalFieldRef = useRef<'bottom' | null>(null);

  useEffect(() => {
    if (!visible) {
      setStudentPickerVisible(false);
      setTimePickerVisible(false);
    }
  }, [visible]);

  const handleKeyboardShow = useCallback(() => {
    if (focusedModalFieldRef.current === 'bottom') {
      setTimeout(() => {
        editModalScrollRef.current?.scrollToEnd({ animated: true });
      }, 80);
    }
  }, []);

  const handleKeyboardHide = useCallback(() => {
    focusedModalFieldRef.current = null;
  }, []);

  const { isKeyboardVisible, keyboardHeight } = useKeyboardHeight({
    onShow: handleKeyboardShow,
    onHide: handleKeyboardHide,
  });

  const editModalScrollContentDynamicStyle = useMemo(() => [
    styles.modalScrollContent,
    isKeyboardVisible && {
      paddingBottom: Platform.OS === 'android' ? Math.max(keyboardHeight * 0.6, 120) : 48,
    },
  ], [styles.modalScrollContent, isKeyboardVisible, keyboardHeight]);

  return (
    <>
      <Modal
        animationType="slide"
        transparent={true}
        visible={visible}
        onRequestClose={onClose}
      >
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          style={styles.modalKeyboardAvoid}
        >
          <TouchableOpacity
            style={styles.modalOverlay}
            activeOpacity={1}
            onPress={() => {
              if (isKeyboardVisible) {
                Keyboard.dismiss();
              } else {
                onClose();
              }
            }}
          >
            <View
              style={[
                styles.editModalContent,
                isKeyboardVisible && styles.editModalContentKeyboard,
              ]}
              onStartShouldSetResponder={() => true}
            >
              <View style={styles.modalHeader}>
                <Text style={styles.modalTitle}>
                  {selectedItem ? '수업 일정 변경 / 메모' : '새 주간 수업 등록'}
                </Text>
                <TouchableOpacity onPress={onClose}>
                  <Feather name="x" size={22} color={theme.colors.textSecondary} />
                </TouchableOpacity>
              </View>

              <ScrollView
                ref={editModalScrollRef}
                style={styles.modalScroll}
                contentContainerStyle={editModalScrollContentDynamicStyle}
                keyboardShouldPersistTaps="handled"
                keyboardDismissMode="on-drag"
                showsVerticalScrollIndicator={true}
              >
                {/* 학생 선택 버튼 */}
                <View style={styles.formGroup}>
                  <Text style={styles.formLabel}>학생 선택 <Text style={styles.reqStar}>*</Text></Text>
                  <TouchableOpacity
                    style={styles.studentPickerBtn}
                    onPress={() => setStudentPickerVisible(true)}
                  >
                    <Text style={formStudentName ? styles.studentPickerText : styles.studentPickerPlaceholder}>
                      {formStudentName || '학생 주소록에서 선택하기'}
                    </Text>
                    <Feather name="search" size={16} color={theme.colors.primary} />
                  </TouchableOpacity>
                </View>

                {/* 요일 선택 */}
                <View style={styles.formRow}>
                  <View style={styles.formCol}>
                    <Text style={styles.formLabel}>요일</Text>
                    <View style={styles.daySelectRow}>
                      {dayLabels.map((d, idx) => (
                        <TouchableOpacity
                          key={d}
                          style={[
                            styles.daySelectPill,
                            formDayOfWeek === idx + 1 && styles.daySelectPillActive,
                          ]}
                          onPress={() => onSelectDay && onSelectDay(idx + 1)}
                        >
                          <Text
                            style={[
                              styles.daySelectPillText,
                              formDayOfWeek === idx + 1 && styles.daySelectPillTextActive,
                            ]}
                          >
                            {d}
                          </Text>
                        </TouchableOpacity>
                      ))}
                    </View>
                  </View>
                </View>

                {/* 시작 시간 */}
                <View style={styles.formGroup}>
                  <Text style={styles.formLabel}>시작 시간 <Text style={styles.reqStar}>*</Text></Text>
                  <TouchableOpacity
                    style={styles.timeSelectorBtn}
                    onPress={() => setTimePickerVisible(true)}
                  >
                    <View style={styles.timeSelectorLeft}>
                      <Feather name="clock" size={14} color={theme.colors.primary} style={styles.timeSelectorIcon} />
                      <Text style={styles.timeSelectorBtnText}>
                        {formStartTime || '10:00'}
                      </Text>
                    </View>
                    <Feather name="chevron-down" size={15} color={theme.colors.primary} />
                  </TouchableOpacity>
                </View>

                {/* 과목 */}
                <View style={styles.formGroup}>
                  <Text style={styles.formLabel}>수업 과목</Text>
                  <TextInput
                    style={styles.formInput}
                    value={formSubject}
                    onChangeText={onChangeSubject}
                    placeholder="예: 파이썬, sketchup, C언어, 자바"
                    placeholderTextColor={theme.colors.placeholder}
                  />
                </View>

                {/* 주소 및 연락처 */}
                <View style={styles.formGroup}>
                  <Text style={styles.formLabel}>방문 주소</Text>
                  <TextInput
                    style={[styles.formInput, styles.multilineInput]}
                    value={formAddress}
                    onChangeText={onChangeAddress}
                    onFocus={() => {
                      focusedModalFieldRef.current = 'bottom';
                      setTimeout(() => {
                        editModalScrollRef.current?.scrollTo({ y: 160, animated: true });
                      }, 120);
                    }}
                    placeholder="거주지 주소"
                    placeholderTextColor={theme.colors.placeholder}
                    multiline={true}
                  />
                </View>

                <View style={styles.formGroup}>
                  <Text style={styles.formLabel}>연락처 정보</Text>
                  <TextInput
                    style={[styles.formInput, styles.multilineInput]}
                    value={formPhoneInfo}
                    onChangeText={onChangePhoneInfo}
                    onFocus={() => {
                      focusedModalFieldRef.current = 'bottom';
                      setTimeout(() => {
                        editModalScrollRef.current?.scrollToEnd({ animated: true });
                      }, 120);
                    }}
                    placeholder="(모)010-0000-0000&#10;(본)010-0000-0000"
                    placeholderTextColor={theme.colors.placeholder}
                    multiline={true}
                  />
                </View>

                {/* 변동 메모 및 프리셋 */}
                <View style={styles.formGroup}>
                  <Text style={styles.formLabel}>이번 주 특이사항 / 변동 메모 (보고서에 인쇄됨)</Text>
                  <View style={styles.presetChipRow}>
                    {['이번주만', '휴일', '아픔', '(30분 수업)'].map((chip) => (
                      <TouchableOpacity
                        key={chip}
                        style={styles.presetChip}
                        onPress={() => onChangeStatusNote && onChangeStatusNote(chip)}
                      >
                        <Text style={styles.presetChipText}>{chip}</Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                  <TextInput
                    style={styles.formInput}
                    value={formStatusNote}
                    onChangeText={onChangeStatusNote}
                    onFocus={() => {
                      focusedModalFieldRef.current = 'bottom';
                      setTimeout(() => {
                        editModalScrollRef.current?.scrollToEnd({ animated: true });
                      }, 120);
                    }}
                    placeholder="예: => 이번주만, => 보강"
                    placeholderTextColor={theme.colors.placeholder}
                  />
                </View>
              </ScrollView>

              {/* 하단 액션 버튼 */}
              <View style={styles.modalBtnRow}>
                {selectedItem && (
                  <TouchableOpacity
                    style={styles.modalDeleteBtn}
                    onPress={onDelete}
                  >
                    <Feather name="trash-2" size={16} color={theme.colors.error} />
                    <Text style={styles.modalDeleteBtnText}>이번주 제외</Text>
                  </TouchableOpacity>
                )}

                {selectedItem && (
                  <TouchableOpacity
                    style={styles.modalRecordBtn}
                    onPress={onGoToClassRecord}
                  >
                    <Feather
                      name="book-open"
                      size={16}
                      color={matchedRecord ? theme.colors.success : theme.colors.primary}
                    />
                    <Text
                      style={[
                        styles.modalRecordBtnText,
                        matchedRecord && styles.modalRecordBtnTextDone,
                      ]}
                    >
                      {matchedRecord ? '일지 수정' : '일지 작성'}
                    </Text>
                  </TouchableOpacity>
                )}

                <TouchableOpacity
                  style={styles.modalSaveBtn}
                  onPress={onSave}
                >
                  <Feather name="check" size={16} color={theme.colors.onPrimary} />
                  <Text style={styles.modalSaveBtnText}>저장하기</Text>
                </TouchableOpacity>
              </View>
            </View>
          </TouchableOpacity>
        </KeyboardAvoidingView>
      </Modal>

      {/* 공용 학생 선택 팝업 모달 */}
      <StudentPickerModal
        visible={studentPickerVisible}
        students={students}
        onSelect={(s) => {
          setStudentPickerVisible(false);
          if (onSelectStudent) onSelectStudent(s);
        }}
        onClose={() => setStudentPickerVisible(false)}
      />

      {/* 시작 시간 GUI 선택 팝업 */}
      <TimePickerModal
        visible={timePickerVisible}
        time={formStartTime}
        title="시작 시간 선택"
        onSelectTime={(t) => onChangeStartTime && onChangeStartTime(t)}
        onClose={() => setTimePickerVisible(false)}
      />
    </>
  );
}

const createStyles = (theme: AppTheme) => StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: theme.colors.modalBackdrop,
    justifyContent: 'flex-end',
  },
  modalKeyboardAvoid: {
    flex: 1,
  },
  editModalContent: {
    backgroundColor: theme.colors.cardBg,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: Platform.OS === 'android' ? 56 : 36,
    maxHeight: '88%',
  },
  editModalContentKeyboard: {
    paddingBottom: 16,
    maxHeight: '94%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
    paddingBottom: 10,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.surfaceVariant,
  },
  modalTitle: {
    fontSize: 17,
    fontWeight: 'bold',
    color: theme.colors.textPrimary,
  },
  modalScroll: {
    flexShrink: 1,
  },
  modalScrollContent: {
    paddingBottom: 10,
  },
  formGroup: {
    marginBottom: 12,
  },
  formRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 12,
  },
  formCol: {
    gap: 4,
  },
  formLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: theme.colors.textSecondary,
    marginBottom: 4,
  },
  reqStar: {
    color: theme.colors.error,
  },
  studentPickerBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: theme.colors.surfaceVariant + '50',
    borderWidth: 1,
    borderColor: theme.colors.outline + '40',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  studentPickerText: {
    fontSize: 14,
    fontWeight: '700',
    color: theme.colors.textPrimary,
  },
  studentPickerPlaceholder: {
    fontSize: 13,
    color: theme.colors.placeholder,
  },
  daySelectRow: {
    flexDirection: 'row',
    gap: 6,
  },
  daySelectPill: {
    width: 38,
    height: 34,
    borderRadius: 6,
    backgroundColor: theme.colors.surfaceVariant + '70',
    alignItems: 'center',
    justifyContent: 'center',
  },
  daySelectPillActive: {
    backgroundColor: theme.colors.primary,
  },
  daySelectPillText: {
    fontSize: 12,
    fontWeight: '700',
    color: theme.colors.textSecondary,
  },
  daySelectPillTextActive: {
    color: theme.colors.onPrimary,
  },
  timeSelectorBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: theme.colors.surfaceVariant + '50',
    borderWidth: 1,
    borderColor: theme.colors.outline + '40',
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 9,
  },
  timeSelectorLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  timeSelectorIcon: {
    marginRight: 6,
  },
  timeSelectorBtnText: {
    fontSize: 13.5,
    fontWeight: '700',
    color: theme.colors.textPrimary,
  },
  formInput: {
    backgroundColor: theme.colors.surfaceVariant + '40',
    borderWidth: 1,
    borderColor: theme.colors.outline + '40',
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 8,
    fontSize: 13,
    color: theme.colors.textPrimary,
  },
  multilineInput: {
    height: 50,
  },
  presetChipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginBottom: 6,
  },
  presetChip: {
    backgroundColor: theme.colors.errorLight,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  presetChipText: {
    fontSize: 11,
    fontWeight: '700',
    color: theme.colors.errorDark,
  },
  modalBtnRow: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    alignItems: 'center',
    gap: 10,
    marginTop: 10,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: theme.colors.surfaceVariant,
  },
  modalDeleteBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 8,
    backgroundColor: theme.colors.errorLight,
  },
  modalDeleteBtnText: {
    fontSize: 12,
    fontWeight: '700',
    color: theme.colors.error,
  },
  modalRecordBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 8,
    backgroundColor: theme.colors.surfaceVariant,
  },
  modalRecordBtnText: {
    fontSize: 12,
    fontWeight: '700',
    color: theme.colors.primary,
  },
  modalRecordBtnTextDone: {
    color: theme.colors.success,
  },
  modalSaveBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 8,
    backgroundColor: theme.colors.primary,
  },
  modalSaveBtnText: {
    fontSize: 13,
    fontWeight: '700',
    color: theme.colors.onPrimary,
  },
});

