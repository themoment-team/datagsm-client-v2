'use client';

import { useState } from 'react';

import { useRouter } from 'next/navigation';

import { useListSelection } from '@datagsm/core/shared/ui/list-table';
import { Panel, PanelLayout, PanelTitle } from '@datagsm/core/shared/ui/panel-layout';
import { toast } from '@datagsm/core/shared/ui/toast';

import type { Student } from '@/entities/student';
import { toastApiError } from '@/shared/lib/toast-api-error';
import { StudentList, useStudentList } from '@/widgets/student-list';

import { useResetStudentData } from '../api/useResetStudentData';
import type { ResetField } from '../model/resetField';
import { ResetConfirmDialog } from './ResetConfirmDialog';
import { ResetFieldsDialog } from './ResetFieldsDialog';
import { SelectedStudentsPanel } from './SelectedStudentsPanel';

const TITLE_ID = 'students-title';
// 검색어나 필터를 바꿔도 고른 학생이 남도록 바뀌지 않는 값을 넘긴다. 여러 번 검색해 고른 학생을 한 번에 초기화한다.
const KEEP_SELECTION = {};

type Step = 'students' | 'fields' | 'confirm';

// Figma "컬럼 초기화"(884:8349, 1089:58482, 1089:58947): 학생 고르기 → 비울 정보 고르기 → 확인.
export const ColumnResetScreen = () => {
  const router = useRouter();
  const [step, setStep] = useState<Step>('students');
  const [fields, setFields] = useState<ResetField[]>([]);
  const list = useStudentList();
  const { selected, getCheckboxProps, deselect } = useListSelection<Student>(
    KEEP_SELECTION,
    list.isPlaceholderData,
  );
  const resetStudentData = useResetStudentData();
  const close = () => router.push('/students');

  const handleConfirm = async () => {
    try {
      await resetStudentData.mutateAsync({ studentIds: selected.map(({ id }) => id), fields });
      // 끝난 화면으로 뒤로 가기 하지 않게 지금 기록을 바꾼다.
      router.replace('/students');
      toast(`학생 ${selected.length}명의 정보를 초기화했습니다`);
    } catch (error) {
      toastApiError(error, '학생 정보를 초기화하지 못했습니다');
    }
  };

  return (
    <PanelLayout layout="main-side">
      <Panel
        as="main"
        aria-labelledby={TITLE_ID}
        fill
        className="border-r border-glass-line bg-glass-fill backdrop-blur-glass"
        header={
          <PanelTitle as="h1" id={TITLE_ID}>
            학생 관리
          </PanelTitle>
        }
      >
        <div className="flex flex-1 flex-col gap-2">
          <p className="text-label-14 text-foreground-muted">초기화할 학생을 고르세요</p>
          {/* 졸업생이나 자퇴생이 한 명이라도 있으면 서버가 요청 전체를 거절하므로 재학생만 고르게 한다. */}
          <StudentList list={list} enrolledOnly getCheckboxProps={getCheckboxProps} />
        </div>
      </Panel>
      <SelectedStudentsPanel
        students={selected}
        onRemove={deselect}
        onNext={() => setStep('fields')}
      />
      {step === 'fields' && (
        <ResetFieldsDialog
          fields={fields}
          onChange={setFields}
          onPrevious={() => setStep('students')}
          onNext={() => setStep('confirm')}
          onClose={close}
        />
      )}
      {step === 'confirm' && (
        <ResetConfirmDialog
          studentCount={selected.length}
          fields={fields}
          pending={resetStudentData.isPending || resetStudentData.isSuccess}
          onPrevious={() => setStep('fields')}
          onConfirm={() => void handleConfirm()}
          onClose={close}
        />
      )}
    </PanelLayout>
  );
};
