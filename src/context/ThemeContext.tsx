import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useMemo,
  type ReactNode,
} from 'react';
import { useColorScheme } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { THEME_PRESETS, getTheme } from '../theme';
import type { ColorMode, ThemeContextValue, ThemePresetId } from '../types/theme';

const THEME_STORAGE_KEY = '@mydiary_theme_id';
const COLOR_MODE_STORAGE_KEY = '@mydiary_color_mode';
const DEFAULT_THEME_ID: ThemePresetId = 'classic';
const DEFAULT_COLOR_MODE: ColorMode = 'system';
const VALID_COLOR_MODES: readonly ColorMode[] = ['system', 'light', 'dark'];

const isThemePresetId = (value: string): value is ThemePresetId =>
  THEME_PRESETS.some((p) => p.id === value);

const isColorMode = (value: string): value is ColorMode =>
  VALID_COLOR_MODES.includes(value as ColorMode);

const ThemeContext = createContext<ThemeContextValue>({
  currentThemeId: DEFAULT_THEME_ID,
  colorMode: DEFAULT_COLOR_MODE,
  isDark: false,
  theme: getTheme(DEFAULT_THEME_ID, false),
  setThemeId: async () => {},
  setColorMode: async () => {},
  presets: THEME_PRESETS,
});

export interface ThemeProviderProps {
  children: ReactNode;
}

export const ThemeProvider = ({ children }: ThemeProviderProps) => {
  const systemScheme = useColorScheme();
  const [currentThemeId, setCurrentThemeIdState] = useState<ThemePresetId>(DEFAULT_THEME_ID);
  const [colorMode, setColorModeState] = useState<ColorMode>(DEFAULT_COLOR_MODE);

  useEffect(() => {
    const loadSavedTheme = async () => {
      try {
        const [savedId, savedMode] = await Promise.all([
          AsyncStorage.getItem(THEME_STORAGE_KEY),
          AsyncStorage.getItem(COLOR_MODE_STORAGE_KEY),
        ]);
        if (savedId && isThemePresetId(savedId)) {
          setCurrentThemeIdState(savedId);
        }
        if (savedMode && isColorMode(savedMode)) {
          setColorModeState(savedMode);
        }
      } catch (err) {
        console.warn('Failed to load theme from AsyncStorage:', err);
      }
    };
    loadSavedTheme();
  }, []);

  const setThemeId = async (newThemeId: ThemePresetId | string): Promise<void> => {
    if (!isThemePresetId(newThemeId)) return;
    setCurrentThemeIdState(newThemeId);
    try {
      await AsyncStorage.setItem(THEME_STORAGE_KEY, newThemeId);
    } catch (err) {
      console.warn('Failed to save theme to AsyncStorage:', err);
    }
  };

  const setColorMode = async (newMode: ColorMode | string): Promise<void> => {
    if (!isColorMode(newMode)) return;
    setColorModeState(newMode);
    try {
      await AsyncStorage.setItem(COLOR_MODE_STORAGE_KEY, newMode);
    } catch (err) {
      console.warn('Failed to save color mode to AsyncStorage:', err);
    }
  };

  const isDark = colorMode === 'dark' || (colorMode === 'system' && systemScheme === 'dark');
  const currentTheme = useMemo(() => getTheme(currentThemeId, isDark), [currentThemeId, isDark]);

  return (
    <ThemeContext.Provider
      value={{
        currentThemeId,
        colorMode,
        isDark,
        theme: currentTheme,
        setThemeId,
        setColorMode,
        presets: THEME_PRESETS,
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = (): ThemeContextValue => useContext(ThemeContext);
