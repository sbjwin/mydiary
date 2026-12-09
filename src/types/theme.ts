export type ThemePresetId = 'classic' | 'ocean' | 'sage' | 'lavender' | 'sunset';

export type ColorMode = 'system' | 'light' | 'dark';

export interface ThemeSpacing {
  readonly xs: number;
  readonly sm: number;
  readonly md: number;
  readonly lg: number;
}

export interface ThemeDarkOverrides {
  primary: string;
  primaryLight: string;
  primaryDark: string;
  onPrimary: string;
  secondaryContainer: string;
  onSecondaryContainer: string;
  surface: string;
  surfaceVariant: string;
  cardBg: string;
  inputBg: string;
  outline: string;
  textPrimary: string;
  textSecondary: string;
}

export interface ThemePaletteColors {
  id: ThemePresetId;
  name: string;
  subtitle: string;
  description: string;
  primary: string;
  primaryLight: string;
  primaryDark: string;
  onPrimary: string;
  secondaryContainer: string;
  onSecondaryContainer: string;
  surface: string;
  surfaceVariant: string;
  outline: string;
  textPrimary: string;
  textSecondary: string;
}

export interface ThemePreset extends ThemePaletteColors {
  dark: ThemeDarkOverrides;
}

export interface SemanticColorTokens {
  white: string;
  cardBg: string;
  cardBgTint: string;
  inputBg: string;
  headerBg: string;
  tabBarBg: string;
  divider: string;
  modalBackdrop: string;
  bottomBarBg: string;
  bottomBarBorder: string;
  loadingOverlayBg: string;
  shadowColor: string;
  placeholder: string;
  accentGreen: string;
  accentOrange: string;
  error: string;
  errorLight: string;
  errorDark: string;
  errorBorder: string;
  errorSubtleBg: string;
  success: string;
  successLight: string;
  successSurface: string;
  successDark: string;
  successText: string;
  successBorder: string;
  warning: string;
  warningLight: string;
  warningSurface: string;
  warningDark: string;
  warningBorder: string;
  info: string;
  infoLight: string;
  infoSurface: string;
  infoDark: string;
  infoBorder: string;
  amber: string;
  amberLight: string;
  amberSurface: string;
  amberDark: string;
  amberText: string;
  amberBorder: string;
  indigo: string;
  indigoLight: string;
  indigoBorder: string;
  emerald: string;
  emeraldLight: string;
  pink: string;
  pinkLight: string;
  rose: string;
  roseLight: string;
  roseBadgeBg: string;
  roseBorder: string;
  tableHeaderBg: string;
  tableHeaderAccentBg: string;
  tableCellMutedBg: string;
  grayLight: string;
  borderLight: string;
}

export type AppThemeColors = SemanticColorTokens &
  ThemePaletteColors & {
    spacing: ThemeSpacing;
    roundness: number;
  };

export interface AppTheme {
  id: ThemePresetId;
  name: string;
  subtitle: string;
  description: string;
  isDark: boolean;
  colors: AppThemeColors;
  spacing: ThemeSpacing;
  roundness: number;
}

export interface ThemeContextValue {
  currentThemeId: ThemePresetId;
  colorMode: ColorMode;
  isDark: boolean;
  theme: AppTheme;
  setThemeId: (newThemeId: ThemePresetId | string) => Promise<void>;
  setColorMode: (newMode: ColorMode | string) => Promise<void>;
  presets: readonly ThemePreset[];
}
