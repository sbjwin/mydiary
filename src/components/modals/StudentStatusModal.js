import React, { useState, useEffect, useCallback } from 'react';
import {
  Modal,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Platform,
  KeyboardAvoidingView,
  Keyboard,
} from 'react-native';
import { Calendar } from 'react-native-calendars';
import { Feather } from '@expo/vector-icons';
import { useTheme } from '../../context/ThemeContext';
import { theme as defaultTheme } from '../../theme';
import useKeyboardHeight from '../../hooks/useKeyboardHeight';

/**
 * 학생 수강 상태(휴회 / 재수강 복귀)를 전환하는 공통 모달 컴포넌트
 * @param {object} props - 모달 컴포넌트 속성
 * @param {boolean} props.visible - 모달 표시 여부
 * @param {'pause'|'resume'} [props.type='pause'] - 상태 전환 유형 ('pause': 휴회, 'resume': 재수강 복귀)
 * @param {string} [props.studentName=''] - 대상 학생 이름
 * @param {string} [props.date=''] - 선택된 기준 날짜 (YYYY-MM-DD 포맷)
 * @param {(dateStr: string) => void} props.onDateChange - 날짜 변경 콜백 함수
 * @param {string} [props.reason=''] - 휴회 또는 재등록 사유 입력값
 * @param {(text: string) => void} props.onReasonChange - 사유 변경 콜백 함수
 * @param {() => void} props.onConfirm - 상태 변경 확정 콜백 함수
 * @param {() => void} props.onClose - 모달 닫기 콜백 함수
 * @returns {React.JSX.Element} 학생 상태 전환 모달 요소
 */
export default function StudentStatusModal({
  visible,
  type = 'pause', // 'pause' | 'resume'
  studentName = '',
  date = '',
  onDateChange,
  reason = '',
  onReasonChange,
  onConfirm,
  onClose,
}) {
  const { theme: activeTheme } = useTheme();
  const theme = activeTheme || defaultTheme;

  const [showDatePicker, setShowDatePicker] = useState(false);

  useEffect(() => {
    if (!visible) {
      setShowDatePicker(false);
    }
  }, [visible]);

  const handleKeyboardShow = useCallback(() => {
    setShowDatePicker(false);
  }, []);

  const { isKeyboardVisible } = useKeyboardHeight({ onShow: handleKeyboardShow });

  const isPause = type === 'pause';
  const iconName = isPause ? 'pause-circle' : 'play-circle';
  const iconColor = isPause ? theme.colors.warning : theme.colors.success;
  const title = isPause ? '학생 휴회 처리' : '재수강(복귀) 시작';
  const subtitle = isPause
    ? `${studentName || '학생'}을 휴회 상태로 전환합니다.`
    : `${studentName || '학생'}의 새로운 수강 차수를 시작합니다.`;
  const dateLabel = isPause ? '마지막 수업일 (종료일)' : '재수강 시작일';
  const reasonLabel = isPause ? '휴회 사유 (선택 입력)' : '재등록 사유/메모 (선택 입력)';
  const reasonPlaceholder = isPause
    ? '예: 여름방학 휴회, 개인 사정 등'
    : '예: 2학기 재등록';
  const confirmBtnText = isPause ? '휴회 확정' : '재수강 시작';
  const confirmBtnBg = isPause ? theme.colors.warning : theme.colors.success;

  return (
    <Modal
      animationType="fade"
      transparent={true}
      visible={visible}
      onRequestClose={onClose}
      statusBarTranslucent
    >
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.keyboardAvoid}
      >
        <TouchableOpacity
          style={[
            styles.centerModalOverlay,
            { backgroundColor: theme.colors.modalBackdrop },
            isKeyboardVisible && styles.centerModalOverlayKeyboard,
          ]}
          activeOpacity={1}
          onPress={() => {
            if (isKeyboardVisible) {
              Keyboard.dismiss();
            } else {
              onClose();
            }
          }}
        >
          <TouchableOpacity
            style={[styles.dialogCard, { backgroundColor: theme.colors.cardBg, shadowColor: theme.colors.shadowColor }]}
            activeOpacity={1}
            onPress={(e) => e.stopPropagation()}
          >
            <ScrollView
              showsVerticalScrollIndicator={false}
              keyboardShouldPersistTaps="handled"
            >
              <View style={styles.dialogHeader}>
                <Feather name={iconName} size={24} color={iconColor} style={styles.dialogHeaderIcon} />
                <Text style={[styles.dialogTitle, { color: theme.colors.textPrimary }]}>{title}</Text>
              </View>
              <Text style={[styles.dialogSubtitle, { color: theme.colors.textSecondary }]}>
                {subtitle}
              </Text>

              <Text style={[styles.inputLabel, { color: theme.colors.textSecondary }]}>{dateLabel}</Text>
              <TouchableOpacity
                style={[
                  styles.dateSelectorBtn,
                  {
                    borderColor: showDatePicker ? theme.colors.primary : theme.colors.outline + '40',
                    backgroundColor: showDatePicker ? theme.colors.secondaryContainer + '40' : theme.colors.surfaceVariant + '30',
                  },
                ]}
                onPress={() => {
                  Keyboard.dismiss();
                  setShowDatePicker(!showDatePicker);
                }}
              >
                <View style={styles.dateRowLeft}>
                  <Feather name="calendar" size={16} color={theme.colors.primary} style={styles.dateIcon} />
                  <Text style={[styles.dateSelectorText, { color: theme.colors.textPrimary }]}>
                    {date || 'YYYY-MM-DD'}
                  </Text>
                </View>
                <Feather
                  name={showDatePicker ? 'chevron-up' : 'chevron-down'}
                  size={16}
                  color={theme.colors.textSecondary}
                />
              </TouchableOpacity>

              {showDatePicker && (
                <View style={[styles.inlineCalendar, { borderColor: theme.colors.secondaryContainer }]}>
                  <Calendar
                    key={theme.isDark ? 'dark' : 'light'}
                    current={date || undefined}
                    markedDates={date ? { [date]: { selected: true } } : undefined}
                    onDayPress={(day) => {
                      onDateChange(day.dateString);
                      setShowDatePicker(false);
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

              <Text style={[styles.inputLabel, { color: theme.colors.textSecondary }]}>{reasonLabel}</Text>
              <TextInput
                style={[
                  styles.dialogInput,
                  {
                    borderColor: theme.colors.outline + '60',
                    color: theme.colors.textPrimary,
                    backgroundColor: theme.colors.inputBg,
                  },
                ]}
                value={reason}
                onChangeText={onReasonChange}
                placeholder={reasonPlaceholder}
                placeholderTextColor={theme.colors.placeholder}
              />

              <View style={styles.dialogBtnRow}>
                <TouchableOpacity
                  style={[styles.dialogCancelBtn, { backgroundColor: theme.colors.surfaceVariant }]}
                  onPress={onClose}
                >
                  <Text style={[styles.dialogCancelBtnText, { color: theme.colors.textSecondary }]}>취소</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.dialogConfirmBtn, { backgroundColor: confirmBtnBg }]}
                  onPress={onConfirm}
                >
                  <Text style={[styles.dialogConfirmBtnText, { color: theme.colors.onPrimary }]}>{confirmBtnText}</Text>
                </TouchableOpacity>
              </View>
            </ScrollView>
          </TouchableOpacity>
        </TouchableOpacity>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  keyboardAvoid: {
    flex: 1,
  },
  centerModalOverlay: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  centerModalOverlayKeyboard: {
    justifyContent: 'flex-start',
    paddingTop: Platform.OS === 'android' ? 40 : 56,
  },
  dialogCard: {
    width: '100%',
    maxWidth: 380,
    maxHeight: '88%',
    borderRadius: 18,
    padding: 22,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 10,
    elevation: 8,
  },
  dialogHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  dialogHeaderIcon: {
    marginRight: 8,
  },
  dialogTitle: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  dialogSubtitle: {
    fontSize: 13,
    marginBottom: 16,
    lineHeight: 18,
  },
  inputLabel: {
    fontSize: 12,
    fontWeight: '700',
    marginBottom: 6,
    marginTop: 4,
  },
  dialogInput: {
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 9,
    fontSize: 14,
    marginBottom: 12,
  },
  dateSelectorBtn: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 11,
    marginBottom: 12,
  },
  dateRowLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  dateIcon: {
    marginRight: 8,
  },
  dateSelectorText: {
    fontSize: 14,
    fontWeight: '600',
  },
  inlineCalendar: {
    marginBottom: 12,
    borderWidth: 1,
    borderRadius: 10,
    overflow: 'hidden',
  },
  dialogBtnRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 8,
  },
  dialogCancelBtn: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dialogCancelBtnText: {
    fontSize: 14,
    fontWeight: '600',
  },
  dialogConfirmBtn: {
    flex: 1.3,
    paddingVertical: 12,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dialogConfirmBtnText: {
    fontSize: 14,
    fontWeight: 'bold',
  },
});
