'use client';

import { cn } from '@datagsm/core/shared/lib';
import { Badge } from '@datagsm/core/shared/ui/badge';
import { Button } from '@datagsm/core/shared/ui/button';
import { EmptyState } from '@datagsm/core/shared/ui/empty-state';
import { ReloadIcon } from '@datagsm/core/shared/ui/icon';
import { Panel, PanelTitle } from '@datagsm/core/shared/ui/panel-layout';
import { Skeleton } from '@datagsm/core/shared/ui/skeleton';
import { TableCell, TableHeaderCell, TableRow } from '@datagsm/core/shared/ui/table';
import { useQuery } from '@tanstack/react-query';

import { serverStatusQueries } from '../api/serverStatusQueries';
import { STATUS_STYLES } from '../config/statusStyles';
import { formatDate, formatTime, formatUptime } from '../lib/format';
import { getAverageResponseTime } from '../lib/history';
import type { DayStatusDetail, ServerDayStatus } from '../model/types';
import { ScrollTable } from './ScrollTable';
import { StatusBadge } from './StatusBadge';

const TITLE_ID = 'status-day-title';
const HOURS_TITLE_ID = 'status-hours-title';
const CHANGES_TITLE_ID = 'status-changes-title';
const HOUR_AXIS = ['0시', '6시', '12시', '18시', '24시'];

const ServerHours = ({ server }: { server: ServerDayStatus }) => {
  const average = getAverageResponseTime(server.hours);

  return (
    <div className="flex flex-col gap-2">
      <div className="flex justify-between gap-2 text-label-14">
        <h4 className="text-foreground">{server.serverName}</h4>
        <p className="text-foreground-muted">
          {formatUptime(server.uptime)}
          {average !== null && ` · 평균 ${average}ms`}
        </p>
      </div>
      <ol aria-label={`${server.serverName} 시간별 상태`} className="flex h-6 gap-0.5">
        {server.hours.map(({ hour, status }) => {
          const { label, fill } = STATUS_STYLES[status];

          return (
            <li
              key={hour}
              title={`${hour}시 · ${label}`}
              className={cn('min-w-0 flex-1 rounded-xs', fill)}
            >
              <span className="sr-only">
                {hour}시 {label}
              </span>
            </li>
          );
        })}
      </ol>
    </div>
  );
};

const DayRecords = ({ detail }: { detail: DayStatusDetail }) => {
  // 서버마다 오래된 순으로 오는 기록을 한 표에 최근 순으로 모은다.
  const changes = detail.servers
    .flatMap(({ serverType, serverName, changes: serverChanges }) =>
      serverChanges.map((change) => ({ ...change, serverType, serverName })),
    )
    .sort((a, b) => b.changedAt.localeCompare(a.changedAt));

  return (
    <div className="flex flex-col gap-8">
      <section aria-labelledby={HOURS_TITLE_ID} className="flex flex-col gap-2">
        <h3 id={HOURS_TITLE_ID} className="text-heading-20 text-foreground">
          시간별 상태
        </h3>
        <div className="flex flex-col gap-4">
          {detail.servers.map((server) => (
            <ServerHours key={server.serverType} server={server} />
          ))}
          <div
            aria-hidden="true"
            className="flex justify-between text-caption-12 text-foreground-muted"
          >
            {HOUR_AXIS.map((hour) => (
              <span key={hour}>{hour}</span>
            ))}
          </div>
        </div>
      </section>

      <section aria-labelledby={CHANGES_TITLE_ID} className="flex flex-col gap-2">
        <h3 id={CHANGES_TITLE_ID} className="text-heading-20 text-foreground">
          기록
        </h3>
        {changes.length === 0 ? (
          <p className="text-label-14 text-foreground-muted">이날 상태가 바뀐 기록이 없습니다.</p>
        ) : (
          <ScrollTable
            label="기록"
            head={
              <>
                <TableHeaderCell className="w-23">시각</TableHeaderCell>
                <TableHeaderCell>서버</TableHeaderCell>
                <TableHeaderCell className="w-27">상태</TableHeaderCell>
              </>
            }
          >
            {changes.map(({ serverType, serverName, changedAt, currentStatus }) => (
              <TableRow key={`${serverType}-${changedAt}-${currentStatus}`}>
                <TableCell>{formatTime(changedAt)}</TableCell>
                <TableCell>{serverName}</TableCell>
                <TableCell>
                  <StatusBadge status={currentStatus} />
                </TableCell>
              </TableRow>
            ))}
          </ScrollTable>
        )}
      </section>
    </div>
  );
};

// 오른쪽 칸이다. 고른 날의 시간별 상태와 상태가 바뀐 기록을 보여 준다 (Figma "Pane/11월 14일").
export const DayPanel = ({ date, isToday }: { date: string; isToday: boolean }) => {
  const { data, isPending, refetch } = useQuery(serverStatusQueries.day(date));

  const renderBody = () => {
    if (isPending) {
      return (
        <div aria-busy="true" className="flex flex-col gap-4">
          <Skeleton className="h-50" />
          <Skeleton className="h-40" />
        </div>
      );
    }

    // 다시 받다 실패해도 받은 기록이 있으면 그대로 둔다. 왼쪽 칸이 최신이 아님을 알린다.
    if (!data) {
      return (
        <EmptyState
          title="기록을 불러오지 못했습니다"
          description="잠시 뒤 다시 시도하세요."
          action={
            <Button variant="secondary" onClick={() => void refetch()}>
              <ReloadIcon />
              다시 시도
            </Button>
          }
        />
      );
    }

    return <DayRecords detail={data} />;
  };

  return (
    <Panel
      aria-labelledby={TITLE_ID}
      fill={!isPending && !data}
      className="bg-glass-fill backdrop-blur-glass"
      header={
        <PanelTitle id={TITLE_ID} adornment={isToday && <Badge>오늘</Badge>}>
          {formatDate(date)}
        </PanelTitle>
      }
    >
      {renderBody()}
    </Panel>
  );
};
