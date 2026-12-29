'use client';

import { Suspense, useEffect, useState, useTransition } from 'react';

import { useRouter } from 'next/navigation';

import { Button } from '@datagsm/core/shared/ui/button';
import { ReloadIcon } from '@datagsm/core/shared/ui/icon';
import { Panel, PanelLayout, PanelTitle } from '@datagsm/core/shared/ui/panel-layout';
import { Skeleton } from '@datagsm/core/shared/ui/skeleton';
import type { ServerStatus } from '@datagsm/core/widgets/server-status';
import { useQueryClient } from '@tanstack/react-query';

import { serverStatusQueries } from '../api/serverStatusQueries';
import type { SelectedDay } from '../model/types';
import { DayPanel } from './DayPanel';
import { STATUS_POLL_INTERVAL, StatusOverview } from './StatusOverview';

const TITLE_ID = 'status-title';
const SERVER_COUNT = 4;

interface StatusScreenProps {
  // 앱 서버가 재는 중인 지금 상태. 다 잴 때까지(최대 3초) 왼쪽 본문만 스켈레톤으로 둔다.
  liveStatuses: Promise<ServerStatus[]>;
  // 한국 시간 오늘 날짜(YYYY-MM-DD)
  today: string;
}

const OverviewSkeleton = () => (
  <div aria-busy="true" className="flex flex-col gap-4">
    <Skeleton className="h-7 w-60" />
    {Array.from({ length: SERVER_COUNT }, (_, index) => (
      <Skeleton key={index} className="h-26" />
    ))}
  </div>
);

// Figma "서비스 상태": 서버별 상태 · 고른 날의 기록 두 칸. 날을 고르기 전에는 오늘 기록을 보여 준다.
export const StatusScreen = ({ liveStatuses, today }: StatusScreenProps) => {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [selected, setSelected] = useState<SelectedDay | null>(null);
  const [isRefreshing, startRefresh] = useTransition();
  const date = selected?.date ?? today;

  const handleRefresh = () => {
    startRefresh(() => router.refresh());
    void queryClient.invalidateQueries({ queryKey: serverStatusQueries.all() });
  };

  // 지금 상태는 서버 컴포넌트가 재므로 화면을 다시 받아야 갱신된다. 장애가 복구되면 누르지 않아도 바뀌게 한다.
  useEffect(() => {
    const timer = setInterval(() => {
      if (document.visibilityState === 'visible') router.refresh();
    }, STATUS_POLL_INTERVAL);

    return () => clearInterval(timer);
  }, [router]);

  return (
    <PanelLayout layout="half">
      <Panel
        aria-labelledby={TITLE_ID}
        className="border-r border-glass-line bg-glass-fill backdrop-blur-glass"
        header={
          <PanelTitle
            id={TITLE_ID}
            as="h1"
            actions={
              <Button variant="secondary" disabled={isRefreshing} onClick={handleRefresh}>
                <ReloadIcon />
                새로고침
              </Button>
            }
          >
            서비스 상태
          </PanelTitle>
        }
      >
        <Suspense fallback={<OverviewSkeleton />}>
          <StatusOverview
            liveStatuses={liveStatuses}
            today={today}
            selected={selected}
            onSelect={setSelected}
          />
        </Suspense>
      </Panel>
      <DayPanel date={date} isToday={date === today} />
    </PanelLayout>
  );
};
