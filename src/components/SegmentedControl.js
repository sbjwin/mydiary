import React, { useMemo } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Feather, MaterialCommunityIcons } from '@expo/vector-icons';
import { useTheme } from '../context/ThemeContext';
import { theme as defaultTheme } from '../theme';
import { triggerSelection } from '../utils/haptics';

/**
 * 앱 전반에서 일관된 알약형 세그먼트 탭 전환 UI를 제공하는 공용 컴포넌트
 * @param {object} props - 컴포넌트 속성
 * @param {Array<{ value: string, label: string, icon?: string, iconFamily?: 'feather'|'material' }>} props.options - 탭 목록
 * @param {string} props.value - 현재 선택된 값
 * @param {(val: string) => void} props.onChange - 선택 변경 콜백
 * @param {object} [props.style] - 컨테이너 추가 스타일
 * @returns {React.JSX.Element} 세그먼트 컨트롤 요소
 */
export default function SegmentedControl({ options = [], value, onChange, style }) {
  const { theme: activeTheme } = useTheme();
  const theme = activeTheme || defaultTheme;
  const styles = useMemo(() => createStyles(theme), [theme]);

  return (
    <View style={[styles.container, style]} accessibilityRole="tablist">
      {options.map((option) => {
        const isSelected = option.value === value;
        const iconColor = isSelected ? theme.colors.primary : theme.colors.textSecondary;
        const IconComp = option.iconFamily === 'material' ? MaterialCommunityIcons : Feather;

        return (
          <TouchableOpacity
            key={option.value}
            style={[styles.tabButton, isSelected && styles.tabButtonActive]}
            onPress={() => {
              if (option.value !== value) {
                triggerSelection();
              }
              if (onChange) onChange(option.value);
            }}
            activeOpacity={0.75}
            accessibilityRole="tab"
            accessibilityState={{ selected: isSelected }}
            accessibilityLabel={option.label}
          >
            {!!option.icon && (
              <IconComp
                name={option.icon}
                size={15}
                color={iconColor}
                style={styles.tabIcon}
              />
            )}
            <Text
              style={[styles.tabText, isSelected && styles.tabTextActive]}
              numberOfLines={1}
            >
              {option.label}
            </Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

const createStyles = (theme) => StyleSheet.create({
  container: {
    flexDirection: 'row',
    backgroundColor: theme.colors.surfaceVariant,
    borderRadius: 12,
    padding: 4,
    borderWidth: 1,
    borderColor: theme.colors.outline + '55',
  },
  tabButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 40,
    paddingVertical: 8,
    paddingHorizontal: 8,
    borderRadius: 9,
  },
  tabButtonActive: {
    backgroundColor: theme.colors.cardBg || theme.colors.white || theme.colors.surface,
    shadowColor: theme.colors.shadowColor,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 3,
    elevation: 2,
  },
  tabIcon: {
    marginRight: 6,
  },
  tabText: {
    fontSize: 13,
    fontWeight: '600',
    color: theme.colors.textSecondary,
  },
  tabTextActive: {
    color: theme.colors.primary,
    fontWeight: '700',
  },
});
