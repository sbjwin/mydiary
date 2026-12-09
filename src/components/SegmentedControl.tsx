import React, { useMemo, type ComponentProps } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, type StyleProp, type ViewStyle } from 'react-native';
import { Feather, MaterialCommunityIcons } from '@expo/vector-icons';
import { useTheme } from '../context/ThemeContext';
import { theme as defaultTheme } from '../theme';
import { triggerSelection } from '../utils/haptics';
import type { AppTheme } from '../types/theme';

type FeatherIconName = ComponentProps<typeof Feather>['name'];
type MaterialIconName = ComponentProps<typeof MaterialCommunityIcons>['name'];

export interface SegmentedOption<T extends string = string> {
  value: T;
  label: string;
  icon?: FeatherIconName | MaterialIconName | string;
  iconFamily?: 'feather' | 'material';
}

export interface SegmentedControlProps<T extends string = string> {
  options?: readonly SegmentedOption<T>[];
  value: T;
  onChange?: (val: T) => void;
  style?: StyleProp<ViewStyle>;
}

/**
 * 앱 전반에서 일관된 알약형 세그먼트 탭 전환 UI를 제공하는 공용 컴포넌트
 */
export default function SegmentedControl<T extends string = string>({
  options = [],
  value,
  onChange,
  style,
}: SegmentedControlProps<T>) {
  const { theme: activeTheme } = useTheme();
  const theme = activeTheme || defaultTheme;
  const styles = useMemo(() => createStyles(theme), [theme]);

  return (
    <View style={[styles.container, style]} accessibilityRole="tablist">
      {options.map((option) => {
        const isSelected = option.value === value;
        const iconColor = isSelected ? theme.colors.primary : theme.colors.textSecondary;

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
            {!!option.icon &&
              (option.iconFamily === 'material' ? (
                <MaterialCommunityIcons
                  name={option.icon as MaterialIconName}
                  size={15}
                  color={iconColor}
                  style={styles.tabIcon}
                />
              ) : (
                <Feather
                  name={option.icon as FeatherIconName}
                  size={15}
                  color={iconColor}
                  style={styles.tabIcon}
                />
              ))}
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

const createStyles = (theme: AppTheme) => StyleSheet.create({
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
