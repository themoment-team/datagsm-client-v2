'use client';

import { useState } from 'react';

import Link from 'next/link';

import { type Student, studentQueries } from '@datagsm/core/entities/student';
import { Button, buttonVariants } from '@datagsm/core/shared/ui/button';
import { PlusIcon } from '@datagsm/core/shared/ui/icon';
import { Panel, PanelLayout, PanelTitle } from '@datagsm/core/shared/ui/panel-layout';
import { toast } from '@datagsm/core/shared/ui/toast';
import { useQuery } from '@tanstack/react-query';

import { get } from '@/shared/api';
import { StudentList, type StudentListState, useStudentList } from '@/widgets/student-list';

import { GraduateThirdGradeButton } from './GraduateThirdGradeButton';
import { StudentCreatedDialog } from './StudentCreatedDialog';
import { StudentDetailPanel } from './StudentDetailPanel';
import { StudentExcelActions } from './StudentExcelActions';
import { StudentFormDialog } from './StudentFormDialog';

const TITLE_ID = 'students-title';

type DialogState =
  { kind: 'create' } | { kind: 'edit'; student: Student } | { kind: 'created' } | null;

// 방금 추가한 학생과, 추가할 때 보고 있던 필터·쪽.
interface CreatedStudent {
  student: Student;
  filters: StudentListState['filters'];
  page: number;
}

// 상세에 보여 줄 학생을 정한다. 고르지 않았거나 고른 학생이 목록에서 사라지면 지금 쪽의 첫 학생이다.
// 추가한 학생은 지금 쪽에 없을 수 있어 필터나 쪽을 바꾸기 전까지 따로 보여 준다. 응답을 그대로 들고 있으면
// 수정·일괄 졸업·Excel 업로드 뒤에 옛 정보가 남으므로, 이름으로 다시 찾은 값이 오면 그 값을 쓴다.
const useSelectedStudent = ({ students, filters, paging }: StudentListState) => {
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [created, setCreated] = useState<CreatedStudent | null>(null);

  const listed = students?.find(({ id }) => id === selectedId);
  const offPage =
    !listed &&
    created?.student.id === selectedId &&
    created.filters === filters &&
    created.page === paging.page
      ? created.student
      : null;
  const { data: found } = useQuery({
    ...studentQueries.list(get, { page: 0, size: 100, sortBy: 'ID', name: offPage?.name }),
    enabled: offPage !== null,
  });
  const latestOffPage =
    offPage && found ? found.students.find(({ id }) => id === offPage.id) : offPage;

  return {
    selected: listed ?? latestOffPage ?? students?.[0] ?? null,
    select: setSelectedId,
    selectCreated: (student: Student) => {
      setSelectedId(student.id);
      setCreated({ student, filters, page: paging.page });
    },
    // 추가한 학생의 이름을 고치면 옛 이름으로는 다시 찾을 수 없으므로 저장된 값으로 바꿔 둔다.
    updateCreated: (student: Student) =>
      setCreated((current) =>
        current?.student.id === student.id ? { ...current, student } : current,
      ),
  };
};

// Figma "학생 관리"(1089:51368): 목록 · 상세. 추가·수정·졸업 창은 오른쪽 상세 자리에 뜬다.
export const StudentsScreen = () => {
  const list = useStudentList();
  const { selected, select, selectCreated, updateCreated } = useSelectedStudent(list);
  const [dialog, setDialog] = useState<DialogState>(null);
  const closeDialog = () => setDialog(null);

  return (
    <PanelLayout layout="main-side">
      <Panel
        as="main"
        aria-labelledby={TITLE_ID}
        fill
        className="border-r border-glass-line bg-glass-fill backdrop-blur-glass"
        header={
          <PanelTitle
            as="h1"
            id={TITLE_ID}
            actions={
              <>
                <StudentExcelActions />
                <Link
                  href="/students/column-reset"
                  className={buttonVariants({ variant: 'secondary' })}
                >
                  컬럼 초기화
                </Link>
                <GraduateThirdGradeButton />
                <Button onClick={() => setDialog({ kind: 'create' })}>
                  <PlusIcon />
                  추가
                </Button>
              </>
            }
          >
            학생 관리
          </PanelTitle>
        }
      >
        <StudentList list={list} selectedId={selected?.id ?? null} onSelect={select} />
      </Panel>
      <StudentDetailPanel
        key={selected?.id}
        student={selected}
        isLoading={list.students === undefined && !list.isFailed}
        onEdit={(student) => setDialog({ kind: 'edit', student })}
      />
      {dialog?.kind === 'create' && (
        <StudentFormDialog
          onClose={closeDialog}
          onCreated={(student) => {
            selectCreated(student);
            setDialog({ kind: 'created' });
          }}
          onSaved={closeDialog}
        />
      )}
      {dialog?.kind === 'edit' && (
        <StudentFormDialog
          student={dialog.student}
          onClose={closeDialog}
          onCreated={closeDialog}
          onSaved={(saved) => {
            if (saved) updateCreated(saved);
            closeDialog();
            toast('학생 정보를 저장했습니다');
          }}
        />
      )}
      {dialog?.kind === 'created' && <StudentCreatedDialog onClose={closeDialog} />}
    </PanelLayout>
  );
};
