import React, { useState, useEffect, useMemo } from 'react';
import {
  Modal,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  FlatList,
  KeyboardAvoidingView,
  Keyboard,
  Platform,
  StyleSheet,
  useWindowDimensions,
} from 'react-native';
import { Feather } from '@expo/vector-icons';
import { useTheme } from '../../context/ThemeContext';
import { theme as defaultTheme } from '../../theme';
import useKeyboardHeight from '../../hooks/useKeyboardHeight';
import Separator from '../Separator';

/**
 * 이름·학교·전화번호 통합 검색을 지원하는 공용 학생 선택 바텀시트 모달
 * @param {object} props - 모달 속성
 * @param {boolean} props.visible - 모달 표시 여부
 * @param {Array<object>} [props.students=[]] - 선택 가능한 학생 배열
 * @param {(student: object) => void} props.onSelect - 학생 선택 콜백
 * @param {() => void} props.onClose - 닫기 콜백
 * @param {string} [props.title='학생 선택'] - 모달 제목
 * @param {() => void} [props.onNavigateAddStudent] - 학생 없을 때 주소록 이동 콜백
 * @returns {React.JSX.Element} 학생 선택 모달 요소
 */
export default function StudentPickerModal({
  visible,
  students = [],
  onSelect,
  onClose,
  title = '학생 선택',
  onNavigateAddStudent,
}) {
  const { theme: activeTheme } = useTheme();
  const theme = activeTheme || defaultTheme;
  const styles = useMemo(() => createStyles(theme), [theme]);
  const { height: screenHeight } = useWindowDimensions();
  const [searchQuery, setSearchQuery] = useState('');
  const { isKeyboardVisible, keyboardHeight } = useKeyboardHeight();

  useEffect(() => {
    if (!visible) {
      setSearchQuery('');
    }
  }, [visible]);

  const filteredStudents = useMemo(() => {
    const sorted = [...(students || [])].sort((a, b) =>
      (a.name || '').localeCompare(b.name || '', 'ko')
    );
    const trimmed = searchQuery.trim();
    if (!trimmed) return sorted;

    const q = trimmed.toLowerCase();
    const numericQ = q.replace(/-/g, '');
    return sorted.filter((s) => {
      const nameMatch = (s.name || '').toLowerCase().includes(q);
      const schoolMatch = (s.school_grade || '').toLowerCase().includes(q);
      const mobile = (s.mobile_phone || '').toLowerCase();
      const phone = (s.phone_number || '').toLowerCase();
      const mobileDigits = mobile.replace(/-/g, '');
      const phoneDigits = phone.replace(/-/g, '');
      const mobileMatch = mobile.includes(q) || (numericQ && mobileDigits.includes(numericQ));
      const phoneMatch = phone.includes(q) || (numericQ && phoneDigits.includes(numericQ));
      return nameMatch || schoolMatch || mobileMatch || phoneMatch;
    });
  }, [students, searchQuery]);

  const overlayDynamicStyle = useMemo(() => [
    styles.overlay,
    isKeyboardVisible && styles.overlayKeyboard,
  ], [styles.overlay, styles.overlayKeyboard, isKeyboardVisible]);

  const contentDynamicStyle = useMemo(() => {
    if (!isKeyboardVisible) {
      return [styles.content, { maxHeight: Math.min(screenHeight * 0.78, 560) }];
    }
    const safeTop = Platform.OS === 'android' ? 36 : 48;
    const availableHeight = screenHeight - keyboardHeight - safeTop - 20;
    return [
      styles.content,
      styles.contentKeyboard,
      { height: undefined, maxHeight: Math.max(availableHeight, 240) },
    ];
  }, [styles.content, styles.contentKeyboard, isKeyboardVisible, keyboardHeight, screenHeight]);

  const handleBackdropPress = () => {
    if (isKeyboardVisible) {
      Keyboard.dismiss();
    } else if (onClose) {
      onClose();
    }
  };

  return (
    <Modal
      animationType="slide"
      transparent={true}
      visible={visible}
      onRequestClose={handleBackdropPress}
      statusBarTranslucent
    >
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={overlayDynamicStyle}
      >
        <TouchableOpacity
          style={styles.backdrop}
          activeOpacity={1}
          onPress={handleBackdropPress}
          accessibilityLabel="학생 선택 창 닫기"
        />

        <View style={contentDynamicStyle} onStartShouldSetResponder={() => true}>
          <View style={styles.header}>
            <View style={styles.titleRow}>
              <Feather name="users" size={18} color={theme.colors.primary} style={styles.titleIcon} />
              <Text style={styles.title}>{title}</Text>
            </View>
            <TouchableOpacity
              onPress={() => {
                Keyboard.dismiss();
                if (onClose) onClose();
              }}
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
              accessibilityRole="button"
              accessibilityLabel="닫기"
            >
              <Feather name="x" size={22} color={theme.colors.textSecondary} />
            </TouchableOpacity>
          </View>

          {students.length > 0 && (
            <View style={styles.searchContainer}>
              <Feather name="search" size={17} color={theme.colors.textSecondary} style={styles.searchIcon} />
              <TextInput
                style={styles.searchInput}
                placeholder="학생 이름, 학교, 전화번호 검색..."
                placeholderTextColor={theme.colors.placeholder || theme.colors.textSecondary}
                value={searchQuery}
                onChangeText={setSearchQuery}
                autoCorrect={false}
                returnKeyType="search"
                accessibilityLabel="학생 검색 입력란"
              />
              {searchQuery.length > 0 && (
                <TouchableOpacity
                  onPress={() => setSearchQuery('')}
                  hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                  style={styles.clearBtn}
                  accessibilityRole="button"
                  accessibilityLabel="검색어 지우기"
                >
                  <Feather name="x-circle" size={16} color={theme.colors.textSecondary} />
                </TouchableOpacity>
              )}
            </View>
          )}

          {students.length === 0 ? (
            <View style={styles.emptyBox}>
              <Feather name="users" size={30} color={theme.colors.outline} style={styles.emptyIcon} />
              <Text style={styles.emptyText}>등록된 재원 학생이 없습니다.</Text>
              {onNavigateAddStudent && (
                <TouchableOpacity
                  style={styles.addStudentBtn}
                  onPress={() => {
                    if (onClose) onClose();
                    onNavigateAddStudent();
                  }}
                  accessibilityRole="button"
                  accessibilityLabel="학생 주소록에서 추가하기"
                >
                  <Text style={styles.addStudentBtnText}>주소록에서 추가하기</Text>
                </TouchableOpacity>
              )}
            </View>
          ) : filteredStudents.length === 0 ? (
            <View style={styles.emptyBox}>
              <Feather name="search" size={28} color={theme.colors.outline} style={styles.emptyIcon} />
              <Text style={styles.emptyText}>검색 결과와 일치하는 학생이 없습니다.</Text>
            </View>
          ) : (
            <FlatList
              data={filteredStudents}
              keyExtractor={(item) => String(item.id)}
              style={styles.list}
              contentContainerStyle={styles.listContent}
              keyboardShouldPersistTaps="handled"
              ItemSeparatorComponent={Separator}
              renderItem={({ item }) => (
                <TouchableOpacity
                  style={styles.studentRow}
                  onPress={() => {
                    Keyboard.dismiss();
                    if (onSelect) onSelect(item);
                  }}
                  activeOpacity={0.7}
                  accessibilityRole="button"
                  accessibilityLabel={`${item.name} 학생 선택`}
                >
                  <View style={styles.studentInfo}>
                    <Text style={styles.studentName}>{item.name}</Text>
                    <Text style={styles.studentSub}>
                      {item.school_grade || '학교/학년 미지정'}
                      {item.study_method ? ` · ${item.study_method}` : ''}
                    </Text>
                  </View>
                  <Feather name="chevron-right" size={18} color={theme.colors.textSecondary} />
                </TouchableOpacity>
              )}
            />
          )}
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const createStyles = (theme) => StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: theme.colors.modalBackdrop || 'rgba(0, 0, 0, 0.45)',
    justifyContent: 'flex-end',
  },
  overlayKeyboard: {
    justifyContent: 'flex-start',
    paddingTop: Platform.OS === 'android' ? 36 : 48,
    paddingHorizontal: 14,
  },
  backdrop: {
    ...StyleSheet.absoluteFillObject,
  },
  content: {
    backgroundColor: theme.colors.cardBg || theme.colors.white || theme.colors.surface,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    height: '75%',
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 10,
  },
  contentKeyboard: {
    borderRadius: 20,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.outline,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  titleIcon: {
    marginRight: 8,
  },
  title: {
    fontSize: 18,
    fontWeight: 'bold',
    color: theme.colors.textPrimary,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.colors.surfaceVariant,
    borderRadius: 12,
    paddingHorizontal: 12,
    marginBottom: 12,
    minHeight: 44,
  },
  searchIcon: {
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    color: theme.colors.textPrimary,
    paddingVertical: 8,
  },
  clearBtn: {
    padding: 6,
  },
  list: {
    flex: 1,
  },
  listContent: {
    paddingBottom: 20,
  },
  emptyBox: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 36,
  },
  emptyIcon: {
    marginBottom: 10,
  },
  emptyText: {
    fontSize: 14,
    color: theme.colors.textSecondary,
    marginBottom: 16,
    textAlign: 'center',
  },
  addStudentBtn: {
    backgroundColor: theme.colors.primary,
    paddingVertical: 12,
    paddingHorizontal: 18,
    borderRadius: theme.roundness,
    minHeight: 44,
    justifyContent: 'center',
  },
  addStudentBtnText: {
    color: theme.colors.onPrimary,
    fontWeight: 'bold',
    fontSize: 14,
  },
  studentRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 14,
    paddingHorizontal: 4,
    minHeight: 52,
  },
  studentInfo: {
    flex: 1,
  },
  studentName: {
    fontSize: 16,
    fontWeight: '700',
    color: theme.colors.textPrimary,
  },
  studentSub: {
    fontSize: 13,
    color: theme.colors.textSecondary,
    marginTop: 2,
  },
});
