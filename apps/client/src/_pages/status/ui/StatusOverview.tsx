'use client';

import { use } from 'react';

import { cn } from '@datagsm/core/shared/lib';
import { CheckCircleIcon, ReloadIcon, WarningCircleIcon } from '@datagsm/core/shared/ui/icon';
import { Notice } from '@datagsm/core/shared/ui/notice';
import { Skeleton } from '@datagsm/core/shared/ui/skeleton';
import type { ServerStatus } from '@datagsm/core/widgets/server-status';
import { useQuery } from '@tanstack/react-query';

import { serverStatusQueries } from '../api/serverStatusQueries';
import { SERVERS } from '../config/servers';
import { STATUS_STYLES } from '../config/statusStyles';
import { formatCheckedTime, formatUptime } from '../lib/format';
import { getCurrentStatus } from '../lib/history';
import type { SelectedDay } from '../model/types';
import { DailyBars } from './DailyBars';
import { IncidentSection } from './IncidentSection';
import { StatusBadge } from './StatusBadge';

// 서버가 1분마다 상태를 기록하므로 그보다 자주 받지 않는다.
export const STATUS_POLL_INTERVAL = 60_000;

interface StatusOverviewProps {
  liveStatuses: Promise<ServerStatus[]>;
  today: string;
  selected: SelectedDay | null;
  onSelect: (day: SelectedDay) => void;
}

// 왼쪽 칸 본문이다 (Figma "서비스 상태 / 정상·배포 중·장애", "확인 실패").
// 지금 상태는 앱 서버가 직접 재고, 90일 막대와 장애 목록은 상태 이력 API에서 받는다.
// 이력 API도 재는 대상(Web 서버)이라 함께 멈출 수 있다. 그래도 지금 상태는 보이게 둘을 나눠 그린다.
export const StatusOverview = ({
  liveStatuses,
  today,
  selected,
  onSelect,
}: StatusOverviewProps) => {
  const statuses = use(liveStatuses);
  const daily = useQuery(serverStatusQueries.daily());
  const incidentList = useQuery(serverStatusQueries.incidents());
  const todayDetail = useQuery({
    ...serverStatusQueries.day(today),
    refetchInterval: STATUS_POLL_INTERVAL,
  });

  const incidents = incidentList.data?.incidents;
  const servers = statuses.map((live) => {
    const { serverType, description } = SERVERS[live.id];
    const changes = todayDetail.data?.servers.find(
      (server) => server.serverType === serverType,
    )?.changes;

    return {
      ...live,
      serverType,
      description,
      current: getCurrentStatus(live, changes),
      history: daily.data?.servers.find((server) => server.serverType === serverType),
    };
  });

  const namesOf = (status: 'OUTAGE' | 'DEPLOYING') =>
    servers
      .filter(({ current }) => current === status)
      .map(({ label }) => label)
      .join(', ');
  const outageNames = namesOf('OUTAGE');
  const deployingNames = namesOf('DEPLOYING');
  const isAllOutage = servers.every(({ current }) => current === 'OUTAGE');
  const checkedAt = statuses.at(-1)?.checkedAt;

  const isStale = [daily, incidentList, todayDetail].some((query) => query.isRefetchError);
  const isHistoryMissing = [daily, incidentList].some((query) => query.isLoadingError);

  const summary = outageNames
    ? {
        Icon: WarningCircleIcon,
        title: isAllOutage ? '모든 서비스 장애' : '일부 서비스 장애',
      }
    : deployingNames
      ? { Icon: ReloadIcon, title: '배포 진행 중' }
      : { Icon: CheckCircleIcon, title: '모든 서비스 정상' };

  return (
    <div className="flex flex-col gap-6">
      <div role="status" className="flex items-center gap-2">
        <summary.Icon className={cn('shrink-0', outageNames && 'text-error')} />
        <div className="flex flex-col gap-0.5">
          <p className="text-heading-20 text-foreground">{summary.title}</p>
          {checkedAt && (
            <p className="text-label-14 text-foreground-muted">
              마지막 확인 {formatCheckedTime(checkedAt)}
            </p>
          )}
        </div>
      </div>

      {outageNames && (
        <Notice kind="warning">
          {outageNames} 서버가 응답하지 않습니다. 복구되면 이 화면에 바로 표시됩니다.
        </Notice>
      )}
      {deployingNames && (
        <Notice>{deployingNames} 서버를 배포하고 있습니다. 응답이 느릴 수 있습니다.</Notice>
      )}
      {isStale && (
        <Notice kind="warning" role="status">
          최신 상태를 확인하지 못했습니다. 마지막으로 확인한 상태를 보여 줍니다.
        </Notice>
      )}
      {isHistoryMissing && (
        <Notice kind="warning" role="status">
          상태 기록을 불러오지 못했습니다. 새로고침을 눌러 다시 시도하세요.
        </Notice>
      )}

      <ul className="flex flex-col gap-6">
        {servers.map(({ id, label, serverType, description, current, history }) => (
          <li key={id} className="flex flex-col gap-2">
            <div className="flex items-center gap-2">
              <h2 className="min-w-0 flex-1 text-body-16 text-foreground">{label}</h2>
              <StatusBadge status={current} />
            </div>
            <p className="text-label-14 text-foreground-muted">{description}</p>
            {daily.isPending && <Skeleton className="h-14" />}
            {history && (
              <>
                <DailyBars
                  serverType={serverType}
                  serverName={label}
                  days={history.days}
                  incidents={incidents ?? []}
                  selectedDate={selected?.serverType === serverType ? selected.date : null}
                  onSelect={(date) => onSelect({ date, serverType })}
                />
                <div className="flex justify-between text-caption-12 text-foreground-muted">
                  <span>90일 전</span>
                  <span>{formatUptime(history.uptime)}</span>
                  <span>오늘</span>
                </div>
              </>
            )}
          </li>
        ))}
      </ul>

      {daily.data && (
        <ul aria-label="범례" className="flex gap-4 text-caption-12 text-foreground-muted">
          {Object.values(STATUS_STYLES).map(({ label, fill }) => (
            <li key={label} className="flex items-center gap-1.5">
              <span aria-hidden="true" className={cn('size-2.5 rounded-xs', fill)} />
              {label}
            </li>
          ))}
        </ul>
      )}

      {incidents && (
        <IncidentSection incidents={incidents} selected={selected} onSelect={onSelect} />
      )}
    </div>
  );
};
