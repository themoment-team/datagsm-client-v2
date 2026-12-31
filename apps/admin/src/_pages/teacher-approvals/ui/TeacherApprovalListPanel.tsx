import { type Account, getTeacherDepartmentLabel } from '@datagsm/core/entities/account';
import { cn } from '@datagsm/core/shared/lib';
import { Button } from '@datagsm/core/shared/ui/button';
import { EmptyState } from '@datagsm/core/shared/ui/empty-state';
import { ReloadIcon } from '@datagsm/core/shared/ui/icon';
import { ListTable } from '@datagsm/core/shared/ui/list-table';
import { Panel, PanelTitle } from '@datagsm/core/shared/ui/panel-layout';
import { TableCell, TableRow } from '@datagsm/core/shared/ui/table';
import type { ComponentProps } from 'react';

import { EMPTY_VALUE, formatDate, getApplicantName } from '../lib/format';

const TITLE_ID = 'teacher-approvals-title';

// Figma 폭(176·64·72·나머지·96)에 칸 여백(첫·끝 칸 20, 가운데 칸 16)을 더했다.
const COLUMNS = [
  { label: '이메일', className: 'w-49' },
  { label: '성함', className: 'w-20' },
  { label: '소속 부서', className: 'w-22' },
  { label: '설명' },
  { label: '신청일', className: 'w-29' },
];

interface TeacherApprovalListPanelProps {
  accounts: Account[];
  totalElements: number | undefined;
  paging: ComponentProps<typeof ListTable>['paging'];
  isFailed: boolean;
  onRetry: () => void;
  selectedId: number | null;
  onSelect: (accountId: number) => void;
}

export const TeacherApprovalListPanel = ({
  accounts,
  totalElements,
  paging,
  isFailed,
  onRetry,
  selectedId,
  onSelect,
}: TeacherApprovalListPanelProps) => {
  const renderBody = () => {
    if (isFailed) {
      return (
        <EmptyState
          title="신청 목록을 불러오지 못했습니다"
          description="잠시 뒤 다시 시도하세요."
          action={
            <Button variant="secondary" onClick={onRetry}>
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
          title="승인 대기 중인 요청이 없습니다"
          description="선생님 역할을 요청하면 여기에 보입니다."
        />
      );
    }

    return (
      <ListTable columns={COLUMNS} paging={paging} totalElements={totalElements}>
        {accounts.map((account) => {
          const { id, email, teacher, createdAt } = account;
          const isSelected = id === selectedId;

          return (
            <TableRow
              key={id}
              className={cn('relative', isSelected ? 'bg-row-selected' : 'hover:bg-row-hover')}
            >
              <TableCell>
                {/* 줄 전체를 누를 수 있게 버튼이 줄 위에 투명하게 펼쳐진다. */}
                <button
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => onSelect(id)}
                  className="max-w-full cursor-pointer truncate text-left align-middle after:absolute after:inset-0"
                >
                  {email}
                </button>
              </TableCell>
              <TableCell>{getApplicantName(account)}</TableCell>
              <TableCell>
                {teacher ? getTeacherDepartmentLabel(teacher.department) : EMPTY_VALUE}
              </TableCell>
              <TableCell className="text-foreground-muted">
                {teacher?.description || EMPTY_VALUE}
              </TableCell>
              <TableCell>{formatDate(createdAt)}</TableCell>
            </TableRow>
          );
        })}
      </ListTable>
    );
  };

  return (
    <Panel
      aria-labelledby={TITLE_ID}
      fill
      className="border-r border-glass-line bg-glass-fill backdrop-blur-glass"
      header={
        <PanelTitle id={TITLE_ID} as="h1">
          선생님 역할 승인
        </PanelTitle>
      }
    >
      {renderBody()}
    </Panel>
  );
};
