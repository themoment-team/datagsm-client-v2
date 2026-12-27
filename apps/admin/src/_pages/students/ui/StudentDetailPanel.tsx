import {
  type Student,
  STUDENT_MAJOR_LABEL,
  STUDENT_ROLE_LABEL,
  STUDENT_SEX_LABEL,
  type StudentRole,
} from '@datagsm/core/entities/student';
import { Badge } from '@datagsm/core/shared/ui/badge';
import { Button } from '@datagsm/core/shared/ui/button';
import { EmptyState } from '@datagsm/core/shared/ui/empty-state';
import { EditIcon } from '@datagsm/core/shared/ui/icon';
import { Panel, PanelTitle } from '@datagsm/core/shared/ui/panel-layout';
import { Skeleton } from '@datagsm/core/shared/ui/skeleton';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeaderCell,
  TableRow,
} from '@datagsm/core/shared/ui/table';

const TITLE_ID = 'student-detail-title';
const PANEL_CLASS = 'bg-glass-fill backdrop-blur-glass';
const EMPTY_VALUE = '—';

const getStatusLabel = (role: StudentRole) => {
  if (role === 'GRADUATE') return '졸업';
  if (role === 'WITHDRAWN') return '자퇴';

  return '재학';
};

const getRows = (student: Student) => [
  { label: '학번', value: student.studentNumber },
  { label: '이메일', value: student.email, className: 'font-mono text-code-12' },
  { label: '성별', value: STUDENT_SEX_LABEL[student.sex] },
  { label: '학과', value: student.major && STUDENT_MAJOR_LABEL[student.major] },
  {
    label: '기숙사 호실',
    value: student.dormitoryRoom === null ? null : `${student.dormitoryRoom}호`,
  },
  { label: '전공동아리', value: student.majorClub?.name },
  { label: '자율동아리', value: student.autonomousClub?.name },
  { label: '재학 여부', value: getStatusLabel(student.role) },
];

interface StudentDetailPanelProps {
  // 보여 줄 학생. 목록을 받기 전이거나 목록이 비었거나 불러오지 못하면 null이다.
  student: Student | null;
  isLoading: boolean;
  onEdit: (student: Student) => void;
}

// Figma "학생 관리"(1089:51368)의 오른쪽 칸. 항목 수가 정해진 표라 스크롤 없이 모두 펼친다.
// 보여 줄 학생이 없어도 칸은 남긴다. 검색 결과에 따라 칸이 사라졌다 나타나면 목록 폭이 계속 바뀐다.
export const StudentDetailPanel = ({ student, isLoading, onEdit }: StudentDetailPanelProps) => {
  if (!student) {
    return (
      <Panel
        aria-labelledby={TITLE_ID}
        className={PANEL_CLASS}
        fill
        header={<PanelTitle id={TITLE_ID}>학생 상세</PanelTitle>}
      >
        {isLoading ? (
          <div aria-busy="true">
            <span className="sr-only">학생 정보를 불러오는 중입니다</span>
            <Skeleton className="h-106" />
          </div>
        ) : (
          <EmptyState title="보여 줄 학생이 없습니다" />
        )}
      </Panel>
    );
  }

  return (
    <Panel
      aria-labelledby={TITLE_ID}
      className={PANEL_CLASS}
      header={
        <PanelTitle id={TITLE_ID} adornment={<Badge>{STUDENT_ROLE_LABEL[student.role]}</Badge>}>
          {student.name}
        </PanelTitle>
      }
      footer={
        <Button className="w-full" onClick={() => onEdit(student)}>
          <EditIcon />
          수정
        </Button>
      }
    >
      <Table>
        <TableHead>
          <TableRow>
            <TableHeaderCell className="w-35">항목</TableHeaderCell>
            <TableHeaderCell>내용</TableHeaderCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {getRows(student).map(({ label, value, className }) => (
            <TableRow key={label}>
              <TableCell className="text-foreground-muted">{label}</TableCell>
              <TableCell className={className}>{value ?? EMPTY_VALUE}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </Panel>
  );
};
