import React, { act } from 'react';
import renderer from 'react-test-renderer';
import Separator from '../src/components/Separator';
import ConfirmModal from '../src/components/ConfirmModal';

import ActionMenuItem from '../src/components/ActionMenuItem';
import StatusBadge from '../src/components/StatusBadge';
import FloatingActionButton from '../src/components/FloatingActionButton';
import TimePickerModal from '../src/components/modals/TimePickerModal';
import RecordPrintModal from '../src/components/modals/RecordPrintModal';
import ScheduleEditModal from '../src/components/modals/ScheduleEditModal';
import SegmentedControl from '../src/components/SegmentedControl';
import StudentPickerModal from '../src/components/modals/StudentPickerModal';
import WeeklyExportModal from '../src/components/modals/WeeklyExportModal';
import { ToastProvider, useToast } from '../src/components/ToastProvider';
import { Text, TouchableOpacity } from 'react-native';
import type { Student } from '../src/types';

describe('공통 컴포넌트 단위 테스트', () => {
  test('Separator 컴포넌트가 오류 없이 렌더링되어야 함', () => {
    let component!: renderer.ReactTestRenderer;
    act(() => {
      component = renderer.create(<Separator />);
    });
    expect(component).toBeDefined();
    expect(component.toJSON()).toBeTruthy();
  });

  test('ConfirmModal 컴포넌트가 visible=false일 때 정상 렌더링되어야 함', () => {
    let component!: renderer.ReactTestRenderer;
    act(() => {
      component = renderer.create(
        <ConfirmModal
          visible={false}
          title="테스트 제목"
          message="테스트 메시지"
          onConfirm={jest.fn()}
          onCancel={jest.fn()}
        />
      );
    });
    expect(component).toBeDefined();
  });

  test('ConfirmModal 컴포넌트가 destructive 모드에서 정상 렌더링되어야 함', () => {
    let component!: renderer.ReactTestRenderer;
    act(() => {
      component = renderer.create(
        <ConfirmModal
          visible={true}
          title="삭제 확인"
          message="정말 삭제하시겠습니까?"
          isDestructive={true}
          confirmText="삭제하기"
          onConfirm={jest.fn()}
          onCancel={jest.fn()}
        />
      );
    });
    expect(component).toBeDefined();
  });

  test('ActionMenuItem 컴포넌트가 정상 렌더링되어야 함', () => {
    let component!: renderer.ReactTestRenderer;
    act(() => {
      component = renderer.create(
        <ActionMenuItem
          icon="printer"
          title="프린터로 인쇄"
          subtitle="시스템 인쇄 창을 엽니다"
          onPress={jest.fn()}
        />
      );
    });
    expect(component).toBeDefined();
    expect(component.toJSON()).toBeTruthy();
  });

  test('StatusBadge 컴포넌트가 각 상태(planned, done, active, paused)별로 정상 렌더링되어야 함', () => {
    (['planned', 'done', 'active', 'paused'] as const).forEach((status) => {
      let component!: renderer.ReactTestRenderer;
      act(() => {
        component = renderer.create(
          <StatusBadge status={status} size="sm" />
        );
      });
      expect(component).toBeDefined();
      const treeStr = JSON.stringify(component.toJSON());
      expect(treeStr).toBeTruthy();
      if (status === 'paused') {
        expect(treeStr).toContain('휴회');
      }
    });
  });

  test('FloatingActionButton 컴포넌트가 원형 및 확장형으로 정상 렌더링되어야 함', () => {
    let circular!: renderer.ReactTestRenderer;
    let extended!: renderer.ReactTestRenderer;
    act(() => {
      circular = renderer.create(
        <FloatingActionButton icon="plus" onPress={jest.fn()} />
      );
      extended = renderer.create(
        <FloatingActionButton icon="user-plus" label="학생 추가" onPress={jest.fn()} />
      );
    });
    expect(circular).toBeDefined();
    expect(circular.toJSON()).toBeTruthy();
    expect(extended).toBeDefined();
    expect(extended.toJSON()).toBeTruthy();
  });

  test('TimePickerModal 컴포넌트가 visible=false 및 true일 때 정상 렌더링되어야 함', () => {
    let hiddenModal!: renderer.ReactTestRenderer;
    let visibleModal!: renderer.ReactTestRenderer;
    act(() => {
      hiddenModal = renderer.create(
        <TimePickerModal
          visible={false}
          time="10:00"
          onSelectTime={jest.fn()}
          onClose={jest.fn()}
        />
      );
      visibleModal = renderer.create(
        <TimePickerModal
          visible={true}
          time="14:30"
          title="정규 수업 시작 시간 선택"
          onSelectTime={jest.fn()}
          onClose={jest.fn()}
        />
      );
    });
    expect(hiddenModal).toBeDefined();
    expect(visibleModal).toBeDefined();
    expect(visibleModal.toJSON()).toBeTruthy();
  });

  test('RecordPrintModal 컴포넌트가 visible=false 및 true일 때 정상 렌더링되어야 함', () => {
    let hiddenModal!: renderer.ReactTestRenderer;
    let studentModal!: renderer.ReactTestRenderer;
    let recordsModal!: renderer.ReactTestRenderer;
    const mockStudent = { id: 's1', name: '홍길동', school_grade: '중2' };
    const mockRecords = [{ id: 'r1', class_date: '2026-04-10', student_id: 's1' }];
    act(() => {
      hiddenModal = renderer.create(
        <RecordPrintModal
          visible={false}
          onClose={jest.fn()}
          printType="records"
          student={mockStudent}
          records={mockRecords}
        />
      );
      studentModal = renderer.create(
        <RecordPrintModal
          visible={true}
          onClose={jest.fn()}
          printType="student"
          student={mockStudent}
          onPrintStudent={jest.fn()}
          onShareStudent={jest.fn()}
        />
      );
      recordsModal = renderer.create(
        <RecordPrintModal
          visible={true}
          onClose={jest.fn()}
          printType="records"
          student={mockStudent}
          records={mockRecords}
          onPrintRecords={jest.fn()}
          onShareRecords={jest.fn()}
        />
      );
    });
    expect(hiddenModal).toBeDefined();
    expect(studentModal).toBeDefined();
    expect(studentModal.toJSON()).toBeTruthy();
    expect(recordsModal).toBeDefined();
    expect(recordsModal.toJSON()).toBeTruthy();
  });

  test('ScheduleEditModal 컴포넌트가 visible=false 및 true일 때 정상 렌더링되어야 함', () => {
    let hiddenModal!: renderer.ReactTestRenderer;
    let visibleModal!: renderer.ReactTestRenderer;
    const mockStudents: Student[] = [
      {
        id: 's1',
        name: '홍길동',
        school_grade: '고1',
        mobile_phone: '010-1234-5678',
        status: 'active',
        first_enrolled_date: '2026-04-01',
        current_term_number: 1,
        terms: [],
      },
    ];
    act(() => {
      hiddenModal = renderer.create(
        <ScheduleEditModal
          visible={false}
          onClose={jest.fn()}
          students={mockStudents}
        />
      );
      visibleModal = renderer.create(
        <ScheduleEditModal
          visible={true}
          onClose={jest.fn()}
          selectedItem={{ id: 'item1', studentName: '홍길동', dayOfWeek: 1, date: '2026-04-13', startTime: '14:00' }}
          students={mockStudents}
          formStudentName="홍길동"
          formDayOfWeek={1}
          formStartTime="14:00"
          formSubject="파이썬"
          onSave={jest.fn()}
          onDelete={jest.fn()}
          onGoToClassRecord={jest.fn()}
        />
      );
    });
    expect(hiddenModal).toBeDefined();
    expect(visibleModal).toBeDefined();
    expect(visibleModal.toJSON()).toBeTruthy();
  });

  test('SegmentedControl 컴포넌트가 탭 옵션과 선택 상태를 정상 렌더링해야 함', () => {
    let component!: renderer.ReactTestRenderer;
    act(() => {
      component = renderer.create(
        <SegmentedControl
          value="active"
          onChange={jest.fn()}
          options={[
            { value: 'active', label: '재원생' },
            { value: 'paused', label: '휴회생' },
          ]}
        />
      );
    });
    const tree = JSON.stringify(component.toJSON());
    expect(tree).toContain('재원생');
    expect(tree).toContain('휴회생');
  });

  test('StudentPickerModal 컴포넌트가 visible=true일 때 학생 목록을 렌더링해야 함', () => {
    let component!: renderer.ReactTestRenderer;
    const pickerStudents: Student[] = [
      {
        id: 's1',
        name: '김철수',
        school_grade: '초6',
        status: 'active',
        first_enrolled_date: '2026-04-01',
        current_term_number: 1,
        terms: [],
      },
    ];
    act(() => {
      component = renderer.create(
        <StudentPickerModal
          visible={true}
          students={pickerStudents}
          onSelect={jest.fn()}
          onClose={jest.fn()}
        />
      );
    });
    expect(JSON.stringify(component.toJSON())).toContain('김철수');
  });

  test('WeeklyExportModal 컴포넌트가 visible=true일 때 ActionMenuItem 기반 항목을 렌더링해야 함', () => {
    let component!: renderer.ReactTestRenderer;
    act(() => {
      component = renderer.create(
        <WeeklyExportModal
          visible={true}
          onClose={jest.fn()}
          weekTitleInfo={{ title: '2026년 12월 1주차', range: '11/30 ~ 12/6' }}
          onPrint={jest.fn()}
          onSharePdf={jest.fn()}
          onShareDocx={jest.fn()}
          onShareHwpx={jest.fn()}
        />
      );
    });
    const tree = JSON.stringify(component.toJSON());
    expect(tree).toContain('한글 문서 (.hwpx) 파일 공유');
  });

  test('ToastProvider가 showToast 호출 시 비차단 토스트 메시지를 렌더링해야 함', () => {
    function Trigger() {
      const { showToast } = useToast();
      return (
        <TouchableOpacity onPress={() => showToast('저장 완료 테스트', 'success')}>
          <Text>트리거</Text>
        </TouchableOpacity>
      );
    }

    let component!: renderer.ReactTestRenderer;
    act(() => {
      component = renderer.create(
        <ToastProvider>
          <Trigger />
        </ToastProvider>
      );
    });

    const btn = component.root.findByType(TouchableOpacity);
    act(() => {
      btn.props.onPress();
    });

    expect(JSON.stringify(component.toJSON())).toContain('저장 완료 테스트');
  });
});

