import React, { useMemo, type ComponentProps } from 'react';
import { View, Text, StyleSheet, type StyleProp, type TextStyle, type ViewStyle } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { useTheme } from '../context/ThemeContext';
import { theme as defaultTheme } from '../theme';

type FeatherIconName = ComponentProps<typeof Feather>['name'];

export type StatusBadgeStatus = 'done' | 'planned' | 'active' | 'paused' | 'error';

export interface StatusBadgeProps {
  status?: StatusBadgeStatus;
  label?: string;
  size?: 'sm' | 'md';
  icon?: FeatherIconName | null;
  style?: StyleProp<ViewStyle>;
  textStyle?: StyleProp<TextStyle>;
}

/**
 * 수업 상태(예정/일지 완료) 및 학생 재원 상태(재원/휴회)를 시각화하는 공용 뱃지 컴포넌트
 */
export default function StatusBadge({
  status = 'planned',
  label,
  size = 'md',
  icon,
  style,
  textStyle,
}: StatusBadgeProps) {
  const { theme: activeTheme } = useTheme();
  const theme = activeTheme || defaultTheme;
  const styles = useMemo(() => createStyles(), []);

  const isSmall = size === 'sm';

  // 상태별 색상 및 기본 라벨 정의
  let bg = theme.colors.surfaceVariant;
  let text = theme.colors.textSecondary;
  let border: string | null = null;
  let defaultLabel = '';
  let defaultIcon: FeatherIconName | null = null;

  switch (status) {
    case 'done':
      bg = theme.colors.successLight;
      text = theme.colors.successDark;
      defaultLabel = '일지 완료';
      defaultIcon = 'check-circle';
      break;
    case 'planned':
      bg = theme.colors.amberLight;
      text = theme.colors.amberDark;
      defaultLabel = '수업 예정';
      defaultIcon = 'clock';
      break;
    case 'active':
      bg = theme.colors.infoLight;
      border = theme.colors.infoBorder;
      text = theme.colors.infoDark;
      defaultLabel = '재원';
      break;
    case 'paused':
      bg = theme.colors.surfaceVariant;
      border = theme.colors.outline;
      text = theme.colors.textSecondary;
      defaultLabel = '휴회';
      break;
    case 'error':
      bg = theme.colors.errorLight;
      text = theme.colors.errorDark;
      defaultLabel = '오류';
      defaultIcon = 'alert-circle';
      break;
    default:
      bg = theme.colors.surfaceVariant;
      text = theme.colors.textSecondary;
      defaultLabel = '';
      break;
  }

  const displayText = label !== undefined ? label : defaultLabel;
  const displayIcon = icon !== undefined ? icon : defaultIcon;

  return (
    <View
      style={[
        styles.badge,
        isSmall ? styles.badgeSm : styles.badgeMd,
        { backgroundColor: bg },
        border ? [styles.badgeBorder, { borderColor: border }] : null,
        style,
      ]}
      accessibilityRole="text"
      accessibilityLabel={displayText}
    >
      {!!displayIcon && (
        <Feather
          name={displayIcon}
          size={isSmall ? 11 : 12}
          color={text}
          style={styles.icon}
        />
      )}
      <Text
        style={[
          styles.text,
          isSmall ? styles.textSm : styles.textMd,
          { color: text },
          textStyle,
        ]}
      >
        {displayText}
      </Text>
    </View>
  );
}

const createStyles = () => StyleSheet.create({
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeBorder: {
    borderWidth: 1,
  },
  badgeSm: {
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: 6,
  },
  badgeMd: {
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 8,
  },
  icon: {
    marginRight: 4,
  },
  text: {
    fontWeight: '700',
  },
  textSm: {
    fontSize: 11,
  },
  textMd: {
    fontSize: 12,
  },
});
