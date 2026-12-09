import React, { act } from 'react';
import renderer from 'react-test-renderer';
import { Text } from 'react-native';
import { THEME_PRESETS, getTheme } from '../src/theme';
import { ThemeProvider, useTheme } from '../src/context/ThemeContext';
import type { AppThemeColors } from '../src/types';

describe('테마 프리셋 및 다크 모드 토큰 테스트', () => {
  const REQUIRED_KEYS: ReadonlyArray<keyof AppThemeColors> = [
    'primary',
    'onPrimary',
    'secondaryContainer',
    'onSecondaryContainer',
    'surface',
    'surfaceVariant',
    'cardBg',
    'inputBg',
    'outline',
    'textPrimary',
    'textSecondary',
    'placeholder',
    'error',
    'success',
    'warning',
    'info',
    'amber',
    'modalBackdrop',
    'shadowColor',
  ];

  test('5개 프리셋 × 라이트/다크 모든 조합이 필수 시맨틱 토큰을 포함해야 함', () => {
    THEME_PRESETS.forEach((preset) => {
      [false, true].forEach((isDark) => {
        const themeObj = getTheme(preset.id, isDark);
        expect(themeObj.id).toBe(preset.id);
        expect(themeObj.isDark).toBe(isDark);
        REQUIRED_KEYS.forEach((key) => {
          expect(themeObj.colors[key]).toBeTruthy();
        });
        expect(themeObj.colors.surface).not.toBe(themeObj.colors.textPrimary);
      });
    });
  });

  test('ThemeProvider가 하위 컴포넌트에 theme, colorMode, isDark를 정상 제공해야 함', async () => {
    function Consumer() {
      const { currentThemeId, colorMode, isDark, theme } = useTheme();
      return (
        <Text>{`${currentThemeId}:${colorMode}:${String(isDark)}:${theme.colors.primary}`}</Text>
      );
    }

    let tree!: renderer.ReactTestRenderer;
    await act(async () => {
      tree = renderer.create(
        <ThemeProvider>
          <Consumer />
        </ThemeProvider>
      );
    });

    const output = JSON.stringify(tree.toJSON());
    expect(output).toContain('classic:system:false:');
  });
});
