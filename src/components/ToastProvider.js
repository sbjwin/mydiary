import React, { createContext, useContext, useState, useCallback, useRef, useEffect, useMemo } from 'react';
import { View, Text, Animated, StyleSheet } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../context/ThemeContext';
import { theme as defaultTheme } from '../theme';
import { triggerSuccess, triggerWarning } from '../utils/haptics';

const ToastContext = createContext({
  showToast: () => {},
});

const TYPE_META = {
  success: { icon: 'check-circle' },
  info: { icon: 'info' },
  warning: { icon: 'alert-triangle' },
  error: { icon: 'alert-circle' },
};

/**
 * 비차단 하단 Snackbar / Toast 알림을 제공하는 전역 컨텍스트 프로바이더
 * @param {object} props - 컴포넌트 속성
 * @param {React.ReactNode} props.children - 하위 트리
 * @returns {React.JSX.Element} ToastProvider 요소
 */
export function ToastProvider({ children }) {
  const { theme: activeTheme } = useTheme();
  const theme = activeTheme || defaultTheme;
  const insets = useSafeAreaInsets();
  const [toast, setToast] = useState(null);
  const opacity = useRef(new Animated.Value(0)).current;
  const timerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
    };
  }, []);

  const showToast = useCallback((message, type = 'success', duration = 2600) => {
    if (!message) return;
    if (timerRef.current) {
      clearTimeout(timerRef.current);
    }

    if (type === 'error' || type === 'warning') {
      triggerWarning();
    } else if (type === 'success') {
      triggerSuccess();
    }

    setToast({ message, type });
    opacity.setValue(0);
    Animated.timing(opacity, {
      toValue: 1,
      duration: 180,
      useNativeDriver: true,
    }).start();

    timerRef.current = setTimeout(() => {
      Animated.timing(opacity, {
        toValue: 0,
        duration: 180,
        useNativeDriver: true,
      }).start(() => {
        setToast(null);
      });
    }, duration);
  }, [opacity]);

  const styles = useMemo(() => createStyles(theme, insets.bottom), [theme, insets.bottom]);

  const getTypeColors = (type) => {
    switch (type) {
      case 'error':
        return { bg: theme.colors.errorLight, border: theme.colors.errorBorder, fg: theme.colors.errorDark };
      case 'warning':
        return { bg: theme.colors.amberLight, border: theme.colors.amberBorder, fg: theme.colors.amberDark };
      case 'info':
        return { bg: theme.colors.infoLight, border: theme.colors.infoBorder, fg: theme.colors.infoDark };
      case 'success':
      default:
        return { bg: theme.colors.successLight, border: theme.colors.successBorder, fg: theme.colors.successDark };
    }
  };

  const colors = toast ? getTypeColors(toast.type) : null;
  const iconName = toast ? (TYPE_META[toast.type]?.icon || 'check-circle') : 'check-circle';

  return (
    <ToastContext.Provider value={{ showToast }}>
      <View style={styles.root}>
        {children}
        {toast && colors && (
          <Animated.View
            pointerEvents="none"
            style={[
              styles.toastContainer,
              {
                opacity,
                backgroundColor: colors.bg,
                borderColor: colors.border,
              },
            ]}
            accessibilityLiveRegion="polite"
          >
            <Feather name={iconName} size={18} color={colors.fg} style={styles.toastIcon} />
            <Text style={[styles.toastText, { color: colors.fg }]} numberOfLines={2}>
              {toast.message}
            </Text>
          </Animated.View>
        )}
      </View>
    </ToastContext.Provider>
  );
}

export const useToast = () => useContext(ToastContext);

const createStyles = (theme, bottomInset) => StyleSheet.create({
  root: {
    flex: 1,
  },
  toastContainer: {
    position: 'absolute',
    left: 16,
    right: 16,
    bottom: Math.max(bottomInset + 68, 84),
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 14,
    borderWidth: 1,
    shadowColor: theme.colors.shadowColor,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.16,
    shadowRadius: 8,
    elevation: 6,
    zIndex: 999,
  },
  toastIcon: {
    marginRight: 10,
  },
  toastText: {
    flex: 1,
    fontSize: 13.5,
    fontWeight: '700',
    lineHeight: 19,
  },
});

export default ToastProvider;
