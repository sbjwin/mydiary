import { useWindowDimensions } from 'react-native';

export const TABLET_BREAKPOINT = 768;

export interface ResponsiveLayout {
  width: number;
  height: number;
  isTablet: boolean;
  isLandscape: boolean;
  numColumns: number;
  contentMaxWidth: number | undefined;
}

/**
 * 화면 크기에 따라 모바일 / 태블릿(가로·대화면) 레이아웃 정보를 반환하는 반응형 훅
 */
export function useResponsiveLayout(): ResponsiveLayout {
  const { width, height } = useWindowDimensions();
  const isTablet = width >= TABLET_BREAKPOINT;
  const isLandscape = width > height;
  const numColumns = isTablet ? 2 : 1;
  const contentMaxWidth = isTablet ? 960 : undefined;

  return {
    width,
    height,
    isTablet,
    isLandscape,
    numColumns,
    contentMaxWidth,
  };
}

export default useResponsiveLayout;
