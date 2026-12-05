import { useEffect, useState } from 'react';
import { Keyboard, Platform } from 'react-native';

/**
 * 키보드 표시 여부 및 높이를 추적하는 공통 훅
 * @param {object} [options] - 선택적 콜백 옵션
 * @param {(event: object) => void} [options.onShow] - 키보드가 열릴 때 호출되는 콜백
 * @param {() => void} [options.onHide] - 키보드가 닫힐 때 호출되는 콜백
 * @returns {{ isKeyboardVisible: boolean, keyboardHeight: number }} 키보드 상태 객체
 */
export function useKeyboardHeight(options = {}) {
  const { onShow, onHide } = options;
  const [isKeyboardVisible, setIsKeyboardVisible] = useState(false);
  const [keyboardHeight, setKeyboardHeight] = useState(0);

  useEffect(() => {
    const showEvent = Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow';
    const hideEvent = Platform.OS === 'ios' ? 'keyboardWillHide' : 'keyboardDidHide';

    const showSub = Keyboard.addListener(showEvent, (e) => {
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
