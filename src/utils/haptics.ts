import { Platform } from 'react-native';
import * as Haptics from 'expo-haptics';

/**
 * 웹 환경 및 미지원 기기에서도 절대 크래시하지 않도록 보호된 햅틱 유틸리티
 */
export const triggerSelection = (): void => {
  if (Platform.OS === 'web') return;
  try {
    Promise.resolve(Haptics.selectionAsync()).catch(() => {});
  } catch {
    // 햅틱 미지원 기기 무시
  }
};

export const triggerLightImpact = (): void => {
  if (Platform.OS === 'web') return;
  try {
    Promise.resolve(Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)).catch(() => {});
  } catch {
    // 햅틱 미지원 기기 무시
  }
};

export const triggerMediumImpact = (): void => {
  if (Platform.OS === 'web') return;
  try {
    Promise.resolve(Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium)).catch(() => {});
  } catch {
    // 햅틱 미지원 기기 무시
  }
};

export const triggerSuccess = (): void => {
  if (Platform.OS === 'web') return;
  try {
    Promise.resolve(Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success)).catch(() => {});
  } catch {
    // 햅틱 미지원 기기 무시
  }
};

export const triggerWarning = (): void => {
  if (Platform.OS === 'web') return;
  try {
    Promise.resolve(Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning)).catch(() => {});
  } catch {
    // 햅틱 미지원 기기 무시
  }
};
