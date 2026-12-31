import { cn } from '@datagsm/core/shared/lib';
import { Button } from '@datagsm/core/shared/ui/button';
import { CheckboxOption } from '@datagsm/core/shared/ui/checkbox-option';
import { EmptyState } from '@datagsm/core/shared/ui/empty-state';
import { ReloadIcon } from '@datagsm/core/shared/ui/icon';
import { ListTable } from '@datagsm/core/shared/ui/list-table';
import { TableCell, TableRow } from '@datagsm/core/shared/ui/table';
import type { ComponentProps } from 'react';

import {
  type Student,
  STUDENT_MAJOR_LABEL,
  STUDENT_ROLE_LABEL,
  STUDENT_SEX_LABEL,
} from '@/entities/student';

import type { StudentListState } from '../model/useStudentList';
import { StudentFilterBar } from './StudentFilterBar';

const EMPTY_VALUE = '—';
// 1536보다 좁으면 이메일 칸 자리가 남지 않아 동아리 두 칸을 숨긴다.
const CLUB_COLUMN = 'hidden min-[1536px]:table-cell';
// 체크박스를 켜면 첫 칸이 넓어져 1600보다 좁을 때 이메일이 잘린다. 고르는 데 덜 필요한 성별을 숨긴다.
const SEX_COLUMN_WITH_CHECKBOX = 'hidden min-[1600px]:table-cell';

// 1800px부터는 Figma 1920 화면의 폭, 그보다 좁으면 글자가 들어가는 최소 폭이다. 이메일 칸이 나머지를 채운다.
// 체크박스를 켜면 첫 칸이 체크 칸 폭만큼 넓어진다(Figma 884:8349).
const getColumns = (hasCheckbox: boolean) => [
  { label: '이름', className: hasCheckbox ? 'w-28 min-[1800px]:w-35' : 'w-16 min-[1800px]:w-25' },
  { label: '성별', className: cn('w-12', hasCheckbox && SEX_COLUMN_WITH_CHECKBOX) },
  { label: '학번', className: 'w-14 min-[1800px]:w-16' },
  { label: '이메일' },
  { label: '학과', className: 'w-30 min-[1800px]:w-34' },
  { label: '구분', className: 'w-18 min-[1800px]:w-22' },
  { label: '기숙사 호실', className: 'w-21 min-[1800px]:w-24' },
  { label: '전공동아리', className: cn(CLUB_COLUMN, 'w-21 min-[1800px]:w-24') },
  { label: '자율동아리', className: cn(CLUB_COLUMN, 'w-22 min-[1800px]:w-25') },
];

type StudentListProps = {
  list: StudentListState;
  // 재학생만 고르는 화면은 재학 여부 필터를 숨긴다.
  enrolledOnly?: boolean;
} & (
  | {
      // 줄을 눌러 상세를 여는 목록(학생 관리).
      selectedId: number | null;
      onSelect: (studentId: number) => void;
      getCheckboxProps?: never;
    }
  | {
      // 체크박스로 여러 명을 고르는 목록(컬럼 초기화). core useListSelection의 getCheckboxProps를 그대로 넘긴다.
      getCheckboxProps: (
        students: Student[],
      ) => Pick<ComponentProps<'input'>, 'checked' | 'disabled' | 'onChange'>;
      selectedId?: never;
      onSelect?: never;
    }
);

// 학생 관리(Figma 1089:51368)와 컬럼 초기화(884:8349)가 함께 쓰는 검색·필터 줄과 학생 표다. Panel fill 본문에 둔다.
export const StudentList = ({
  list,
  enrolledOnly,
  selectedId,
  onSelect,
  getCheckboxProps,
}: StudentListProps) => {
  const { filters, changeFilters, paging, students = [], totalElements, isFailed, refetch } = list;

  const renderName = (student: Student) =>
    getCheckboxProps ? (
      // 줄 전체를 눌러 고를 수 있게 라벨이 줄 위에 투명하게 펼쳐진다.
      <CheckboxOption
        padding="none"
        label={student.name}
        className="after:absolute after:inset-0"
        {...getCheckboxProps([student])}
      />
    ) : (
      <button
        type="button"
        aria-pressed={student.id === selectedId}
        onClick={() => onSelect(student.id)}
        className="max-w-full cursor-pointer truncate text-left align-middle after:absolute after:inset-0"
      >
        {student.name}
      </button>
    );

  const renderBody = () => {
    if (isFailed) {
      return (
        <EmptyState
          title="학생을 불러오지 못했습니다"
          description="잠시 뒤 다시 시도하세요."
          action={
            <Button variant="secondary" onClick={() => void refetch()}>
              <ReloadIcon />
              다시 시도
            </Button>
          }
        />
      );
    }

    if (totalElements === 0) {
      return (
        <EmptyState
          title="조건에 맞는 학생이 없습니다"
          description="검색어나 필터를 바꿔 보세요."
        />
      );
    }

    return (
      <ListTable
        columns={getColumns(getCheckboxProps !== undefined)}
        paging={paging}
        totalElements={totalElements}
        selectAll={getCheckboxProps?.(students)}
      >
        {students.map((student) => (
          <TableRow
            key={student.id}
            className={cn(
              'relative',
              student.id === selectedId ? 'bg-row-selected' : 'hover:bg-row-hover',
            )}
          >
            <TableCell>{renderName(student)}</TableCell>
            <TableCell className={cn(getCheckboxProps && SEX_COLUMN_WITH_CHECKBOX)}>
              {STUDENT_SEX_LABEL[student.sex]}
            </TableCell>
            <TableCell>{student.studentNumber ?? EMPTY_VALUE}</TableCell>
            <TableCell>{student.email}</TableCell>
            <TableCell>
              {student.major ? STUDENT_MAJOR_LABEL[student.major] : EMPTY_VALUE}
            </TableCell>
            <TableCell>{STUDENT_ROLE_LABEL[student.role]}</TableCell>
            <TableCell>
              {student.dormitoryRoom === null ? EMPTY_VALUE : `${student.dormitoryRoom}호`}
            </TableCell>
            <TableCell className={CLUB_COLUMN}>{student.majorClub?.name ?? EMPTY_VALUE}</TableCell>
            <TableCell className={CLUB_COLUMN}>
              {student.autonomousClub?.name ?? EMPTY_VALUE}
            </TableCell>
          </TableRow>
        ))}
      </ListTable>
    );
  };

  return (
    <div className="flex flex-1 flex-col gap-2">
      <StudentFilterBar filters={filters} enrolledOnly={enrolledOnly} onChange={changeFilters} />
      {renderBody()}
    </div>
  );
};
