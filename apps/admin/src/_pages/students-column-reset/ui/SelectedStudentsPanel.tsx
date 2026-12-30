import Link from 'next/link';

import { Badge } from '@datagsm/core/shared/ui/badge';
import { Button, buttonVariants } from '@datagsm/core/shared/ui/button';
import { CloseIcon } from '@datagsm/core/shared/ui/icon';
import { IconButton } from '@datagsm/core/shared/ui/icon-button';
import { Panel, PanelTitle } from '@datagsm/core/shared/ui/panel-layout';
import { ScrollArea } from '@datagsm/core/shared/ui/scroll-area';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeaderCell,
  TableRow,
} from '@datagsm/core/shared/ui/table';

import type { Student } from '@/entities/student';

const TITLE_ID = 'column-reset-title';
const STUDENTS_TITLE_ID = 'column-reset-students-title';

interface SelectedStudentsPanelProps {
  students: Student[];
  onRemove: (studentId: number) => void;
  onNext: () => void;
}

// 1단계(Figma 884:8349)의 오른쪽 칸. 왼쪽 목록에서 고른 학생을 보여 준다.
// 창(Dialog)이 아니라 칸이다. 이 단계에서는 왼쪽 목록을 계속 눌러야 하기 때문이다.
// 다른 검색어로 고른 학생은 왼쪽 목록에 없을 수 있어 줄마다 빼기 버튼을 둔다(Figma에 없다).
export const SelectedStudentsPanel = ({
  students,
  onRemove,
  onNext,
}: SelectedStudentsPanelProps) => (
  <Panel
    aria-labelledby={TITLE_ID}
    className="bg-glass-fill backdrop-blur-glass"
    header={
      <PanelTitle
        id={TITLE_ID}
        adornment={<Badge>1 / 3</Badge>}
        actions={
          <Link href="/students" className={buttonVariants({ variant: 'ghost' })}>
            <CloseIcon />
            닫기
          </Link>
        }
      >
        컬럼 초기화
      </PanelTitle>
    }
    footer={
      <div className="flex gap-2 [&>*]:flex-1">
        <Link href="/students" className={buttonVariants({ variant: 'secondary' })}>
          취소
        </Link>
        <Button disabled={students.length === 0} onClick={onNext}>
          다음
        </Button>
      </div>
    }
  >
    <section aria-labelledby={STUDENTS_TITLE_ID} className="flex flex-col gap-2">
      <div className="flex items-center gap-1">
        <h3 id={STUDENTS_TITLE_ID} className="text-heading-20 text-foreground">
          선택한 학생
        </h3>
        <p className="text-label-14 text-foreground-muted">{students.length}명</p>
      </div>
      {students.length === 0 ? (
        <p className="text-label-14 text-foreground-muted">
          왼쪽 목록에서 고른 학생이 여기에 나옵니다.
        </p>
      ) : (
        // 늘어나는 목록이라 최대 높이 280 안에서 스크롤하고 머리줄은 위에 남긴다(AGENTS.md 표 스크롤).
        <ScrollArea className="max-h-70" label="선택한 학생">
          <Table>
            <TableHead className="sticky top-0 z-10">
              <TableRow>
                <TableHeaderCell className="w-21">학번</TableHeaderCell>
                <TableHeaderCell>이름</TableHeaderCell>
                <TableHeaderCell className="w-13">
                  <span className="sr-only">빼기</span>
                </TableHeaderCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {students.map(({ id, studentNumber, name }) => (
                <TableRow key={id}>
                  <TableCell>{studentNumber ?? '—'}</TableCell>
                  <TableCell>{name}</TableCell>
                  <TableCell>
                    <IconButton aria-label={`${name} 빼기`} onClick={() => onRemove(id)}>
                      <CloseIcon />
                    </IconButton>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </ScrollArea>
      )}
    </section>
  </Panel>
);
