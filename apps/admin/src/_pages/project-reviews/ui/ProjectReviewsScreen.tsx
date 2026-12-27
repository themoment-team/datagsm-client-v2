'use client';

import { useState } from 'react';

import { useListPaging } from '@datagsm/core/shared/ui/list-table';
import { PanelLayout } from '@datagsm/core/shared/ui/panel-layout';
import { useQuery } from '@tanstack/react-query';

import { projectReviewQueries } from '../api/projectReviewQueries';
import type {
  ProjectRequestStatus,
  ProjectReview,
  ReviewGroup,
  ReviewTarget,
} from '../model/types';
import { AcceptReviewDialog } from './AcceptReviewDialog';
import { ProjectReviewDetailPanel, ProjectReviewDetailSkeleton } from './ProjectReviewDetailPanel';
import { ProjectReviewListPanel } from './ProjectReviewListPanel';
import { RejectReviewDialog } from './RejectReviewDialog';

type DialogState = { kind: 'accept' | 'reject'; review: ProjectReview } | null;

// Figma "관리자 / 프로젝트 심사"(1089:53347): 신청 목록 · 신청 상세.
// 고른 신청은 화면 상태로 둔다. 고르지 않았거나 고른 신청이 지금 쪽에 없으면(처리해서 빠졌거나 쪽을 넘김) 첫 신청을 보여 준다.
// 빈 목록과 불러오기 실패는 오른쪽 칸을 비워 둔다(1089:72755, 1089:72826).
export const ProjectReviewsScreen = () => {
  const [group, setGroup] = useState<ReviewGroup>('edit');
  const [status, setStatus] = useState<ProjectRequestStatus>('PENDING');
  const [picked, setPicked] = useState<ReviewTarget | null>(null);
  const [dialog, setDialog] = useState<DialogState>(null);
  const paging = useListPaging({ group, status });
  const { page, size } = paging;

  const listOptions = projectReviewQueries.list(group, {
    requestStatus: status,
    page,
    size: size ?? 0,
  });
  const list = useQuery({
    ...listOptions,
    enabled: size !== null,
    // 쪽이나 행 수만 바뀌면 이전 목록을 남긴다. 종류나 상태가 바뀌면 남기지 않는다.
    // 다른 필터의 첫 신청이 잠깐 선택되어 그 상세까지 요청하기 때문이다.
    placeholderData: (previous, previousQuery) => {
      const [, , previousGroup, previousParams] = previousQuery?.queryKey ?? [];
      return previousGroup === group && previousParams?.requestStatus === status
        ? previous
        : undefined;
    },
  });

  const reviews = list.data?.reviews;
  const selected =
    reviews?.find((review) => review.group === picked?.group && review.id === picked.id) ??
    reviews?.[0] ??
    null;
  const closeDialog = () => setDialog(null);

  return (
    <PanelLayout layout="main-side">
      <ProjectReviewListPanel
        group={group}
        status={status}
        onGroupChange={setGroup}
        onStatusChange={setStatus}
        paging={paging}
        list={list.data}
        isError={list.isError && !list.data}
        onRetry={() => void list.refetch()}
        selected={selected}
        onSelect={setPicked}
      />
      {list.isPending && <ProjectReviewDetailSkeleton />}
      {selected && (
        <ProjectReviewDetailPanel
          key={`${selected.group}-${selected.id}`}
          target={selected}
          onAccept={(review) => setDialog({ kind: 'accept', review })}
          onReject={(review) => setDialog({ kind: 'reject', review })}
        />
      )}
      {dialog?.kind === 'accept' && (
        <AcceptReviewDialog review={dialog.review} onClose={closeDialog} />
      )}
      {dialog?.kind === 'reject' && (
        <RejectReviewDialog review={dialog.review} onClose={closeDialog} />
      )}
    </PanelLayout>
  );
};
