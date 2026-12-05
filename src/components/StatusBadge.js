import React, { useMemo } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { useTheme } from '../context/ThemeContext';
import { theme as defaultTheme } from '../theme';

/**
 * 수업 상태(예정/일지 완료) 및 학생 재원 상태(재원/휴회)를 시각화하는 공용 뱃지 컴포넌트
 * @param {object} props - 컴포넌트 속성
 * @param {'done'|'planned'|'active'|'paused'|'error'} [props.status='planned'] - 상태 유형
 * @param {string} [props.label] - 사용자 지정 라벨
 * @param {'sm'|'md'} [props.size='md'] - 크기
 * @param {string|null} [props.icon] - Feather 아이콘 이름
 * @param {object} [props.style] - 컨테이너 스타일
 * @param {object} [props.textStyle] - 텍스트 스타일
 * @returns {React.JSX.Element} 상태 뱃지 요소
 */
export default function StatusBadge({
  status = 'planned',
  label,
  size = 'md',
  icon,
  style,
  textStyle,
}) {
  const { theme: activeTheme } = useTheme();
  const theme = activeTheme || defaultTheme;
  const styles = useMemo(() => createStyles(theme), [theme]);

  const isSmall = size === 'sm';

  // 상태별 색상 및 기본 라벨 정의
  let bg = theme.colors.surfaceVariant;
  let text = theme.colors.textSecondary;
  let border = null;
  let defaultLabel = '';
  let defaultIcon = null;

  switch (status) {
    case 'done':
      bg = theme.colors.successLight || '#DCFCE7';
      text = theme.colors.successDark || '#15803D';
      defaultLabel = '일지 완료';
      defaultIcon = 'check-circle';
      break;
    case 'planned':
      bg = theme.colors.amberLight || '#FEF3C7';
      text = theme.colors.amberDark || '#B45309';
      defaultLabel = '수업 예정';
      defaultIcon = 'clock';
      break;
    case 'active':
      bg = theme.colors.infoLight || '#EFF6FF';
      border = theme.colors.infoBorder || '#BFDBFE';
      text = theme.colors.infoDark || '#1E40AF';
      defaultLabel = '재원';
      break;
    case 'paused':
      bg = theme.colors.surfaceVariant || '#F3F4F6';
      border = theme.colors.outline || '#E5E7EB';
      text = theme.colors.textSecondary || '#6B7280';
      defaultLabel = '휴회';
      break;
    case 'error':
      bg = theme.colors.errorLight || '#FEE2E2';
      text = theme.colors.errorDark || '#B91C1C';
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
