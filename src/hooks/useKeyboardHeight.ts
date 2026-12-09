import { useEffect, useState } from 'react';
import { Keyboard, Platform, type KeyboardEvent } from 'react-native';

export interface UseKeyboardHeightOptions {
  onShow?: (event: KeyboardEvent) => void;
  onHide?: () => void;
}

export interface UseKeyboardHeightResult {
  isKeyboardVisible: boolean;
  keyboardHeight: number;
}

/**
 * 키보드 표시 여부 및 높이를 추적하는 공통 훅
 */
export function useKeyboardHeight(options: UseKeyboardHeightOptions = {}): UseKeyboardHeightResult {
  const { onShow, onHide } = options;
  const [isKeyboardVisible, setIsKeyboardVisible] = useState(false);
  const [keyboardHeight, setKeyboardHeight] = useState(0);

  useEffect(() => {
    const showEvent = Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow';
    const hideEvent = Platform.OS === 'ios' ? 'keyboardWillHide' : 'keyboardDidHide';

    const showSub = Keyboard.addListener(showEvent, (e: KeyboardEvent) => {
      setIsKeyboardVisible(true);
      if (e?.endCoordinates?.height) {
        setKeyboardHeight(e.endCoordinates.height);
      }
      if (onShow) {
        onShow(e);
      }
    });

    const hideSub = Keyboard.addListener(hideEvent, () => {
      setIsKeyboardVisible(false);
      setKeyboardHeight(0);
      if (onHide) {
        onHide();
      }
    });

    return () => {
      showSub.remove();
      hideSub.remove();
    };
  }, [onShow, onHide]);

  return { isKeyboardVisible, keyboardHeight };
}

export default useKeyboardHeight;
