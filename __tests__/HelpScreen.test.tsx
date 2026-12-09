import React, { act } from 'react';
import renderer from 'react-test-renderer';
import { Image, Modal, TouchableOpacity } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { ThemeProvider } from '../src/context/ThemeContext';
import HelpScreen from '../src/screens/HelpScreen';

describe('HelpScreen 시각 사용 가이드 테스트', () => {
  const renderHelpScreen = (): renderer.ReactTestRenderer => {
    let component!: renderer.ReactTestRenderer;
    act(() => {
      component = renderer.create(
        <SafeAreaProvider>
          <ThemeProvider>
            <HelpScreen />
          </ThemeProvider>
        </SafeAreaProvider>
      );
    });
    return component;
  };

  test('HelpScreen이 6대 기능 화면 캡처 프리뷰와 번호별 단계 설명을 렌더링해야 함', () => {
    const component = renderHelpScreen();
    const images = component.root.findAllByType(Image);
    expect(images.length).toBe(6);

    const treeText = JSON.stringify(component.toJSON());
    expect(treeText).toContain('mydiary 시각 사용 가이드');
    expect(treeText).toContain('화면 번호별 사용 방법');
    expect(treeText).toContain('1. 홈 대시보드');
    expect(treeText).toContain('6. 데이터 백업 & 화면 테마 · 다크 모드');
  });

  test('캡처 프리뷰 카드를 터치하면 전체화면 확대 뷰어 모달이 열리고 닫혀야 함', () => {
    const component = renderHelpScreen();
    const previewButton = component.root.findAllByType(TouchableOpacity).find(
      (btn) => btn.props.accessibilityLabel && btn.props.accessibilityLabel.includes('화면 캡처 크게 보기')
    );
    expect(previewButton).toBeDefined();

    act(() => {
      previewButton!.props.onPress();
    });

    const zoomModal = component.root.findByType(Modal);
    expect(zoomModal.props.visible).toBe(true);

    const closeBtn = component.root.findAllByType(TouchableOpacity).find(
      (btn) => btn.props.accessibilityLabel === '확대 보기 닫기'
    );
    expect(closeBtn).toBeDefined();

    act(() => {
      closeBtn!.props.onPress();
    });

    expect(component.root.findByType(Modal).props.visible).toBe(false);
  });
});
