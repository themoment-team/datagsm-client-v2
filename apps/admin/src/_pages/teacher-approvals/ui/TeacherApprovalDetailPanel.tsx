import { type Account, getTeacherDepartmentLabel } from '@datagsm/core/entities/account';
import { Badge } from '@datagsm/core/shared/ui/badge';
import { Button } from '@datagsm/core/shared/ui/button';
import { CheckIcon } from '@datagsm/core/shared/ui/icon';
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
import type { ReactNode } from 'react';

import type { ReviewDecision } from '../api/useReviewTeacherAccount';
import { EMPTY_VALUE, formatLongDate, getApplicantName } from '../lib/format';

const TITLE_ID = 'teacher-approval-detail-title';

interface InfoTableProps {
  email: ReactNode;
  department: ReactNode;
  description: ReactNode;
  createdAt: ReactNode;
}

const InfoTable = ({ email, department, description, createdAt }: InfoTableProps) => (
  <Table>
    <TableHead>
      <TableRow>
        <TableHeaderCell className="w-35">항목</TableHeaderCell>
        <TableHeaderCell>내용</TableHeaderCell>
      </TableRow>
    </TableHead>
    <TableBody>
      <TableRow>
        <TableCell className="text-foreground-muted">이메일</TableCell>
        <TableCell className="font-mono text-code-12">{email}</TableCell>
      </TableRow>
      <TableRow>
        <TableCell className="text-foreground-muted">소속 부서</TableCell>
        <TableCell>{department}</TableCell>
      </TableRow>
      <TableRow>
        <TableCell className="text-foreground-muted">설명</TableCell>
        {/* 설명은 100자까지라 여러 줄이 될 수 있다. 한 줄이면 줄 높이는 48 그대로다. */}
        <TableCell className="py-3">{description}</TableCell>
      </TableRow>
      <TableRow>
        <TableCell className="text-foreground-muted">신청일</TableCell>
        <TableCell>{createdAt}</TableCell>
      </TableRow>
    </TableBody>
  </Table>
);

interface TeacherApprovalDetailPanelProps {
  account: Account;
  disabled: boolean;
  onReview: (decision: ReviewDecision) => void;
}

export const TeacherApprovalDetailPanel = ({
  account,
  disabled,
  onReview,
}: TeacherApprovalDetailPanelProps) => {
  const { email, teacher, createdAt } = account;

  return (
    <Panel
      aria-labelledby={TITLE_ID}
      className="bg-glass-fill backdrop-blur-glass"
      header={
        <PanelTitle id={TITLE_ID} adornment={<Badge>승인 대기</Badge>}>
          {getApplicantName(account)}
        </PanelTitle>
      }
      footer={
        <div className="flex gap-2 [&>*]:flex-1">
          <Button variant="secondary" disabled={disabled} onClick={() => onReview('reject')}>
            거절
          </Button>
          <Button disabled={disabled} onClick={() => onReview('approve')}>
            <CheckIcon />
            승인
          </Button>
        </div>
      }
    >
      <InfoTable
        email={email}
        department={teacher ? getTeacherDepartmentLabel(teacher.department) : EMPTY_VALUE}
        description={teacher?.description || EMPTY_VALUE}
        createdAt={formatLongDate(createdAt)}
      />
    </Panel>
  );
};

// 불러오는 중이라는 안내는 목록 칸의 ListTable이 맡는다.
export const TeacherApprovalDetailSkeleton = () => (
  <Panel
    aria-label="신청 상세"
    className="bg-glass-fill backdrop-blur-glass"
    header={<Skeleton className="h-10 w-40" />}
  >
    <InfoTable
      email={<Skeleton className="h-4" />}
      department={<Skeleton className="h-4" />}
      description={<Skeleton className="h-4" />}
      createdAt={<Skeleton className="h-4" />}
    />
  </Panel>
);
