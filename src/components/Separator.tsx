import React from 'react';
import { View, StyleSheet, type StyleProp, type ViewStyle } from 'react-native';
import { useTheme } from '../context/ThemeContext';
import { theme as defaultTheme } from '../theme';

export interface SeparatorProps {
  style?: StyleProp<ViewStyle>;
}

/**
 * 리스트 아이템 사이 또는 섹션 구분을 위한 공통 구분선 컴포넌트
 */
const Separator = React.memo(({ style }: SeparatorProps) => {
  const { theme: activeTheme } = useTheme();
  const theme = activeTheme || defaultTheme;

  return (
    <View
      style={[
        styles.separator,
        { backgroundColor: theme.colors.outline },
        style,
      ]}
    />
  );
});

Separator.displayName = 'Separator';

const styles = StyleSheet.create({
  separator: {
    height: 1,
  },
});

export default Separator;
