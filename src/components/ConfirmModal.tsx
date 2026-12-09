import React, { useMemo, type ComponentProps } from 'react';
import {
  Modal,
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
} from 'react-native';
import { Feather } from '@expo/vector-icons';
import { useTheme } from '../context/ThemeContext';
import { theme as defaultTheme } from '../theme';
import { triggerLightImpact, triggerWarning } from '../utils/haptics';
import type { AppTheme } from '../types/theme';

type FeatherIconName = ComponentProps<typeof Feather>['name'];

export interface ConfirmModalProps {
  visible: boolean;
  title?: string;
  message?: string;
  confirmText?: string;
  cancelText?: string;
  onConfirm?: () => void;
  onCancel?: () => void;
  isDestructive?: boolean;
  loading?: boolean;
  iconName?: FeatherIconName;
}

/**
 * 앱 전반에서 일관된 UX를 제공하는 공통 확인/삭제 모달 컴포넌트
 */
const ConfirmModal = ({
  visible,
  title = '확인',
  message = '',
  confirmText = '확인',
  cancelText = '취소',
  onConfirm,
  onCancel,
  isDestructive = false,
  loading = false,
  iconName = isDestructive ? 'alert-triangle' : 'help-circle',
}: ConfirmModalProps) => {
  const { theme: activeTheme } = useTheme();
  const theme = activeTheme || defaultTheme;
  const styles = useMemo(() => createStyles(theme), [theme]);

  return (
    <Modal
      transparent
      visible={visible}
      animationType="fade"
      onRequestClose={onCancel}
    >
      <TouchableOpacity
        style={styles.overlay}
        activeOpacity={1}
        onPress={onCancel}
      >
        <View style={styles.dialogCard} onStartShouldSetResponder={() => true}>
          {/* 아이콘 및 헤더 */}
          <View style={styles.header}>
            <View
              style={[
                styles.iconWrap,
                isDestructive ? styles.iconWrapDestructive : styles.iconWrapNormal,
              ]}
            >
              <Feather
                name={iconName}
                size={22}
                color={isDestructive ? theme.colors.error : theme.colors.primary}
              />
            </View>
            <Text style={styles.title}>{title}</Text>
          </View>

          {/* 본문 메시지 */}
          {!!message && <Text style={styles.message}>{message}</Text>}

          {/* 하단 액션 버튼 */}
          <View style={styles.actionRow}>
            <TouchableOpacity
              style={styles.cancelButton}
              onPress={onCancel}
              disabled={loading}
              activeOpacity={0.7}
            >
              <Text style={styles.cancelButtonText}>{cancelText}</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.confirmButton,
                isDestructive ? styles.confirmButtonDestructive : styles.confirmButtonNormal,
              ]}
              onPress={() => {
                if (isDestructive) {
                  triggerWarning();
                } else {
                  triggerLightImpact();
                }
                if (onConfirm) onConfirm();
              }}
              disabled={loading}
              activeOpacity={0.7}
            >
              {loading ? (
                <ActivityIndicator size="small" color={theme.colors.onPrimary} />
              ) : (
                <Text style={styles.confirmButtonText}>{confirmText}</Text>
              )}
            </TouchableOpacity>
          </View>
        </View>
      </TouchableOpacity>
    </Modal>
  );
};

const createStyles = (theme: AppTheme) => StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: theme.colors.modalBackdrop,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  dialogCard: {
    width: '100%',
    maxWidth: 360,
    backgroundColor: theme.colors.cardBg,
    borderRadius: theme.roundness || 12,
    padding: 20,
    elevation: 8,
    shadowColor: theme.colors.shadowColor,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 10,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  iconWrap: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 10,
  },
  iconWrapDestructive: {
    backgroundColor: theme.colors.errorLight,
  },
  iconWrapNormal: {
    backgroundColor: theme.colors.primaryLight,
  },
  title: {
    fontSize: 17,
    fontWeight: '700',
    color: theme.colors.textPrimary,
    flex: 1,
  },
  message: {
    fontSize: 14,
    lineHeight: 20,
    color: theme.colors.textSecondary,
    marginBottom: 20,
  },
  actionRow: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 8,
  },
  cancelButton: {
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 8,
    backgroundColor: theme.colors.surfaceVariant,
    minWidth: 72,
    alignItems: 'center',
  },
  cancelButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: theme.colors.textSecondary,
  },
  confirmButton: {
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 8,
    minWidth: 72,
    alignItems: 'center',
  },
  confirmButtonNormal: {
    backgroundColor: theme.colors.primary,
  },
  confirmButtonDestructive: {
    backgroundColor: theme.colors.error,
  },
  confirmButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: theme.colors.onPrimary,
  },
});

export default ConfirmModal;
