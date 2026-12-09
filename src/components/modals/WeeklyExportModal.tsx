import React, { useMemo } from 'react';
import {
  Modal,
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';
import { Feather } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../../context/ThemeContext';
import { theme as defaultTheme } from '../../theme';
import ActionMenuItem from '../ActionMenuItem';
import type { AppTheme } from '../../types/theme';

export interface WeekTitleInfo {
  title: string;
  range: string;
}

export interface WeeklyExportModalProps {
  visible: boolean;
  onClose: () => void;
  weekTitleInfo?: WeekTitleInfo;
  onPrint?: () => void;
  onSharePdf?: () => void;
  onShareDocx?: () => void;
  onShareHwpx?: () => void;
}

/**
 * 주간 업무 보고서 출력 및 내보내기(인쇄, PDF, Word, HWPX) 선택 모달
 */
export default function WeeklyExportModal({
  visible,
  onClose,
  weekTitleInfo = { title: '', range: '' },
  onPrint,
  onSharePdf,
  onShareDocx,
  onShareHwpx,
}: WeeklyExportModalProps) {
  const { theme: activeTheme } = useTheme();
  const theme = activeTheme || defaultTheme;
  const insets = useSafeAreaInsets();
  const styles = useMemo(() => createStyles(theme, insets.bottom), [theme, insets.bottom]);

  return (
    <Modal
      animationType="slide"
      transparent={true}
      visible={visible}
      onRequestClose={onClose}
      statusBarTranslucent
    >
      <TouchableOpacity
        style={styles.modalOverlay}
        activeOpacity={1}
        onPress={onClose}
        accessibilityLabel="보고서 내보내기 창 닫기"
      >
        <View style={styles.pdfModalContent} onStartShouldSetResponder={() => true}>
          <View style={styles.modalHeader}>
            <View style={styles.headerTextWrap}>
              <Text style={styles.modalTitle}>주간 업무 보고서 출력 및 내보내기</Text>
              <Text style={styles.modalSubtitle}>
                {weekTitleInfo.title} ({weekTitleInfo.range})
              </Text>
            </View>
            <TouchableOpacity
              onPress={onClose}
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
              accessibilityRole="button"
              accessibilityLabel="닫기"
            >
              <Feather name="x" size={22} color={theme.colors.textSecondary} />
            </TouchableOpacity>
          </View>

          <ActionMenuItem
            icon="printer"
            iconColor={theme.colors.primary}
            iconBgColor={theme.colors.primary + '1F'}
            title="프린터로 인쇄 (A4 세로 양식)"
            subtitle="Wi-Fi 프린터 또는 시스템 인쇄 화면을 엽니다"
            onPress={() => {
              onClose();
              if (onPrint) onPrint();
            }}
          />

          <ActionMenuItem
            icon="share-2"
            iconColor={theme.colors.info}
            iconBgColor={theme.colors.infoLight}
            title="PDF 파일 공유 (카톡 / 이메일)"
            subtitle="카카오톡, 메신저 등으로 보고서 PDF를 전송합니다"
            onPress={() => {
              onClose();
              if (onSharePdf) onSharePdf();
            }}
          />

          <ActionMenuItem
            icon="file-word-box-outline"
            iconFamily="material"
            iconColor={theme.colors.primaryDark || theme.colors.primary}
            iconBgColor={theme.colors.primaryLight}
            title="구글 문서 / 워드 (.docx) 파일 공유"
            subtitle="구글 드라이브, 카톡 등으로 전송하여 수정/편집"
            onPress={() => {
              onClose();
              if (onShareDocx) onShareDocx();
            }}
          />

          <ActionMenuItem
            icon="file-document-outline"
            iconFamily="material"
            iconColor={theme.colors.warning || theme.colors.amber}
            iconBgColor={theme.colors.warningLight || theme.colors.amberLight}
            title="한글 문서 (.hwpx) 파일 공유"
            subtitle="한컴오피스 한글, 한컴독스 등으로 전송하여 수정/편집"
            style={styles.lastMenuItem}
            onPress={() => {
              onClose();
              if (onShareHwpx) onShareHwpx();
            }}
          />
        </View>
      </TouchableOpacity>
    </Modal>
  );
}

const createStyles = (theme: AppTheme, bottomInset: number) => StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: theme.colors.modalBackdrop,
    justifyContent: 'flex-end',
  },
  pdfModalContent: {
    backgroundColor: theme.colors.cardBg || theme.colors.surface || theme.colors.white,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: Math.max(bottomInset + 20, 28),
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.surfaceVariant,
  },
  headerTextWrap: {
    flex: 1,
    marginRight: 12,
  },
  modalTitle: {
    fontSize: 17,
    fontWeight: 'bold',
    color: theme.colors.textPrimary,
  },
  modalSubtitle: {
    fontSize: 12,
    marginTop: 2,
    color: theme.colors.textSecondary,
  },
  lastMenuItem: {
    borderBottomWidth: 0,
  },
});
