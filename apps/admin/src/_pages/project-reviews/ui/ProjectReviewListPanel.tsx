'use client';

import { cn } from '@datagsm/core/shared/lib';
import { Badge } from '@datagsm/core/shared/ui/badge';
import { Button } from '@datagsm/core/shared/ui/button';
import { EmptyState } from '@datagsm/core/shared/ui/empty-state';
import { ReloadIcon } from '@datagsm/core/shared/ui/icon';
import { ListTable, type useListPaging } from '@datagsm/core/shared/ui/list-table';
import { Panel, PanelTitle } from '@datagsm/core/shared/ui/panel-layout';
import { SelectField } from '@datagsm/core/shared/ui/select-field';
import { TableCell, TableRow } from '@datagsm/core/shared/ui/table';

import { REQUEST_STATUS_LABEL, REVIEW_GROUP_LABEL, REVIEW_KIND_LABEL } from '../config/labels';
import { formatReviewDate } from '../lib/formatReview';
import type {
  ProjectRequestStatus,
  ProjectReviewList,
  ProjectReviewSummary,
  ReviewGroup,
  ReviewTarget,
} from '../model/types';
import { ProjectIcon } from './ProjectIcon';

const TITLE_ID = 'project-reviews-list-title';

// 폭은 Figma 칸 폭에 칸 여백(가운데 16, 끝 20)을 더한 값이다. 이름 머리는 아이콘(32 + 간격 16)만큼 들여 이름 글자에 맞춘다.
const COLUMNS = [
  { label: '이름', className: 'first:pl-15' },
  { label: '종류', className: 'w-22' },
  { label: '신청자', className: 'w-36' },
  { label: '신청일', className: 'w-28' },
  { label: '상태', className: 'w-27' },
];

const EMPTY_TITLE: Record<ProjectRequestStatus, string> = {
  PENDING: '심사 대기 중인 신청이 없습니다',
  ACCEPTED: '승인한 신청이 없습니다',
  REJECTED: '거절한 신청이 없습니다',
};

// 목록이 종류마다 따로라, 다른 종류의 대기 신청까지 없다고 읽히지 않게 지금 고른 종류만 적는다.
const PENDING_DESCRIPTION: Record<ReviewGroup, string> = {
  edit: '학생이 프로젝트 등록·수정을 신청하면 여기에 보입니다.',
  deletion: '학생이 프로젝트 삭제를 신청하면 여기에 보입니다.',
};

interface ProjectReviewListPanelProps {
  group: ReviewGroup;
  status: ProjectRequestStatus;
  onGroupChange: (group: ReviewGroup) => void;
  onStatusChange: (status: ProjectRequestStatus) => void;
  paging: ReturnType<typeof useListPaging>;
  // 받기 전이거나 실패하면 undefined다.
  list: ProjectReviewList | undefined;
  // 받은 목록 없이 실패했을 때만 true다.
  isError: boolean;
  onRetry: () => void;
  selected: ReviewTarget | null;
  onSelect: (target: ReviewTarget) => void;
}

interface ReviewRowProps {
  review: ProjectReviewSummary;
  isSelected: boolean;
  onSelect: (target: ReviewTarget) => void;
}

const ReviewRow = ({ review, isSelected, onSelect }: ReviewRowProps) => {
  const { group, id, kind, name, iconUrl, requester, requestedAt, status } = review;

  return (
    // 줄 전체를 누를 수 있게 첫 칸의 버튼이 줄 위에 투명하게 펼쳐진다(after:inset-0).
    <TableRow className={cn('relative', isSelected ? 'bg-row-selected' : 'hover:bg-row-hover')}>
      <TableCell>
        <button
          type="button"
          aria-pressed={isSelected}
          onClick={() => onSelect({ group, id })}
          className="flex w-full min-w-0 cursor-pointer items-center gap-4 text-left after:absolute after:inset-0"
        >
          <ProjectIcon iconUrl={iconUrl} />
          <span className="truncate">{name}</span>
        </button>
      </TableCell>
      <TableCell>
        <Badge>{REVIEW_KIND_LABEL[kind]}</Badge>
      </TableCell>
      <TableCell>
        {requester ? (
          <span className="flex flex-col gap-0.5">
            <span className="truncate">{requester.name}</span>
            {requester.studentNumber !== null && (
              <span className="text-caption-12 text-foreground-muted">
                {requester.studentNumber}
              </span>
            )}
          </span>
        ) : (
          '–'
        )}
      </TableCell>
      <TableCell>{formatReviewDate(requestedAt)}</TableCell>
      <TableCell>
        <Badge>{REQUEST_STATUS_LABEL[status]}</Badge>
      </TableCell>
    </TableRow>
  );
};

// Figma "관리자 / 프로젝트 심사"(1089:53347)의 왼쪽 칸. 줄을 누르면 오른쪽에 그 신청 상세가 열린다.
// 이름 검색 칸은 서버가 검색을 지원하지 않아 두지 않는다(datagsm-server#533).
export const ProjectReviewListPanel = ({
  group,
  status,
  onGroupChange,
  onStatusChange,
  paging,
  list,
  isError,
  onRetry,
  selected,
  onSelect,
}: ProjectReviewListPanelProps) => {
  const renderList = () => {
    // Figma "불러오기 실패"(1089:72826)
    if (isError) {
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

    // Figma "심사할 신청 없음"(1089:72755)
    if (list?.totalElements === 0) {
      return (
        <EmptyState
          title={EMPTY_TITLE[status]}
          description={status === 'PENDING' ? PENDING_DESCRIPTION[group] : undefined}
        />
      );
    }

    // 목록을 받기 전에도 그려야 행 수가 정해져 요청이 나간다.
    return (
      <ListTable columns={COLUMNS} paging={paging} totalElements={list?.totalElements}>
        {list?.reviews.map((review) => (
          <ReviewRow
            key={`${review.group}-${review.id}`}
            review={review}
            isSelected={selected?.group === review.group && selected.id === review.id}
            onSelect={onSelect}
          />
        ))}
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
          프로젝트 심사
        </PanelTitle>
      }
    >
      <div className="flex flex-1 flex-col gap-2">
        {/* 빈 화면과 실패 화면에도 남겨 다른 목록으로 갈 수 있게 한다. */}
        <div className="flex justify-end gap-2">
          <SelectField
            aria-label="상태"
            className="w-30"
            value={status}
            onChange={(event) => onStatusChange(event.target.value as ProjectRequestStatus)}
          >
            {Object.entries(REQUEST_STATUS_LABEL).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </SelectField>
          <SelectField
            aria-label="종류"
            className="w-30"
            value={group}
            onChange={(event) => onGroupChange(event.target.value as ReviewGroup)}
          >
            {Object.entries(REVIEW_GROUP_LABEL).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </SelectField>
        </div>
        {renderList()}
      </div>
    </Panel>
  );
};
