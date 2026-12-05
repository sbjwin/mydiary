import React, { createContext, useContext, useState, useEffect, useMemo } from 'react';
import { useColorScheme } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { THEME_PRESETS, getTheme } from '../theme';

const THEME_STORAGE_KEY = '@mydiary_theme_id';
const COLOR_MODE_STORAGE_KEY = '@mydiary_color_mode';
const DEFAULT_THEME_ID = 'classic';
const DEFAULT_COLOR_MODE = 'system';
const VALID_COLOR_MODES = ['system', 'light', 'dark'];

const ThemeContext = createContext({
  currentThemeId: DEFAULT_THEME_ID,
  colorMode: DEFAULT_COLOR_MODE,
  isDark: false,
  theme: getTheme(DEFAULT_THEME_ID, false),
  setThemeId: () => {},
  setColorMode: () => {},
  presets: THEME_PRESETS,
});

export const ThemeProvider = ({ children }) => {
  const systemScheme = useColorScheme();
  const [currentThemeId, setCurrentThemeIdState] = useState(DEFAULT_THEME_ID);
  const [colorMode, setColorModeState] = useState(DEFAULT_COLOR_MODE);

  useEffect(() => {
    const loadSavedTheme = async () => {
      try {
        const [savedId, savedMode] = await Promise.all([
          AsyncStorage.getItem(THEME_STORAGE_KEY),
          AsyncStorage.getItem(COLOR_MODE_STORAGE_KEY),
        ]);
        if (savedId && THEME_PRESETS.some((p) => p.id === savedId)) {
          setCurrentThemeIdState(savedId);
        }
        if (savedMode && VALID_COLOR_MODES.includes(savedMode)) {
          setColorModeState(savedMode);
        }
      } catch (err) {
        console.warn('Failed to load theme from AsyncStorage:', err);
      }
    };
    loadSavedTheme();
  }, []);

  const setThemeId = async (newThemeId) => {
    if (!THEME_PRESETS.some((p) => p.id === newThemeId)) return;
    setCurrentThemeIdState(newThemeId);
    try {
      await AsyncStorage.setItem(THEME_STORAGE_KEY, newThemeId);
    } catch (err) {
      console.warn('Failed to save theme to AsyncStorage:', err);
    }
  };

  const setColorMode = async (newMode) => {
    if (!VALID_COLOR_MODES.includes(newMode)) return;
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

export const useTheme = () => useContext(ThemeContext);
