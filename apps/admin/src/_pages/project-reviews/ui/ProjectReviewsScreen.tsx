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
// 보고 있는 신청은 화면 상태로 고정한다. 처음 보여 주는 첫 신청도 마찬가지다. 목록을 자동으로 다시 받아
// 순서가 바뀌거나 다음 쪽으로 밀려도 그대로 두고, 필터·쪽을 바꾸거나 처리를 마쳤을 때만 비워 첫 신청으로 옮긴다.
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

  // 쪽을 넘기는 동안 보이는 이전 쪽의 첫 신청은 고르지 않는다.
  const first = list.isPlaceholderData ? undefined : list.data?.reviews[0];
  if (!picked && first) setPicked({ group: first.group, id: first.id });

  const setPage = (next: number) => {
    // 보던 쪽이 없어져 ListTable이 스스로 앞쪽으로 옮길 때는 보던 신청을 그대로 둔다.
    const isPageGone = page * (size ?? 0) >= (list.data?.totalElements ?? 0);
    if (!isPageGone) setPicked(null);
    paging.setPage(next);
  };
  const closeDialog = () => setDialog(null);
  const finishReview = () => {
    setDialog(null);
    setPicked(null);
  };

  return (
    <PanelLayout layout="main-side">
      <ProjectReviewListPanel
        group={group}
        status={status}
        onGroupChange={(next) => {
          setGroup(next);
          setPicked(null);
        }}
        onStatusChange={(next) => {
          setStatus(next);
          setPicked(null);
        }}
        paging={{ ...paging, setPage }}
        list={list.data}
        isError={list.isError && !list.data}
        onRetry={() => void list.refetch()}
        selected={picked}
        onSelect={setPicked}
      />
      {!picked && (list.isPending || list.isPlaceholderData) && <ProjectReviewDetailSkeleton />}
      {picked && (
        <ProjectReviewDetailPanel
          key={`${picked.group}-${picked.id}`}
          target={picked}
          onAccept={(review) => setDialog({ kind: 'accept', review })}
          onReject={(review) => setDialog({ kind: 'reject', review })}
        />
      )}
      {dialog?.kind === 'accept' && (
        <AcceptReviewDialog review={dialog.review} onClose={closeDialog} onDone={finishReview} />
      )}
      {dialog?.kind === 'reject' && (
        <RejectReviewDialog review={dialog.review} onClose={closeDialog} onDone={finishReview} />
      )}
    </PanelLayout>
  );
};
