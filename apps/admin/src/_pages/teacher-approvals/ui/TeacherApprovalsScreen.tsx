'use client';

import { useState } from 'react';

import { type Account, accountQueries } from '@datagsm/core/entities/account';
import { useListPaging } from '@datagsm/core/shared/ui/list-table';
import { PanelLayout } from '@datagsm/core/shared/ui/panel-layout';
import { keepPreviousData, useQuery } from '@tanstack/react-query';

import { get } from '@/shared/api';

import type { ReviewDecision } from '../api/useReviewTeacherAccount';
import { ReviewConfirmDialog } from './ReviewConfirmDialog';
import {
  TeacherApprovalDetailPanel,
  TeacherApprovalDetailSkeleton,
} from './TeacherApprovalDetailPanel';
import { TeacherApprovalListPanel } from './TeacherApprovalListPanel';

// 승인을 기다리는 선생님 계정의 목록과 상세다. 고른 신청은 화면 상태로 둔다.
// 고르지 않았거나 고른 신청이 처리되어 목록에서 빠지면 첫 신청을 보여 준다.
export const TeacherApprovalsScreen = () => {
  const [selectedId, setSelectedId] = useState<number | null>(null);
  // 창을 열 때의 계정을 붙잡아 둔다. 처리한 뒤 목록이 바뀌어 선택이 다음 신청으로 넘어가도 창의 이름과 요청 대상은 그대로다.
  const [review, setReview] = useState<{ account: Account; decision: ReviewDecision } | null>(null);
  const paging = useListPaging({});
  const { page, size } = paging;
  const list = useQuery({
    ...accountQueries.list(get, {
      objectType: 'TEACHER',
      status: 'PENDING',
      sortBy: 'ID',
      page,
      // 높이를 재기 전(null)에는 요청하지 않으므로 1은 서버로 가지 않는다.
      size: size ?? 1,
    }),
    enabled: size !== null,
    placeholderData: keepPreviousData,
  });
  const accounts = list.data?.accounts ?? [];
  const totalElements = list.data?.totalElements;
  // 다시 불러오다 실패해도 받은 목록이 있으면 그대로 보여 준다.
  const isFailed = list.isError && !list.data;
  const selected = accounts.find(({ id }) => id === selectedId) ?? accounts[0];

  const renderDetail = () => {
    if (selected) {
      return (
        <TeacherApprovalDetailPanel
          account={selected}
          // 다음 쪽을 받는 동안 보이는 이전 쪽의 신청은 처리하지 못하게 한다.
          disabled={list.isPlaceholderData}
          onReview={(decision) => setReview({ account: selected, decision })}
        />
      );
    }
    // 빈 목록과 불러오기 실패에는 오른쪽 칸을 그리지 않는다.
    if (isFailed || totalElements === 0) return null;

    return <TeacherApprovalDetailSkeleton />;
  };

  return (
    <PanelLayout layout="main-side">
      <TeacherApprovalListPanel
        accounts={accounts}
        totalElements={totalElements}
        paging={paging}
        isFailed={isFailed}
        onRetry={() => void list.refetch()}
        selectedId={selected?.id ?? null}
        onSelect={setSelectedId}
      />
      {renderDetail()}
      {/* 마지막 신청을 처리하면 상세 칸이 사라지므로 창은 화면이 그린다. */}
      {review && <ReviewConfirmDialog {...review} onClose={() => setReview(null)} />}
    </PanelLayout>
  );
};
