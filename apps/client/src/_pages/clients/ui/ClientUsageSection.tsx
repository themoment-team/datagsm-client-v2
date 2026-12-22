'use client';

import { cn } from '@datagsm/core/shared/lib';
import { Button } from '@datagsm/core/shared/ui/button';
import { ReloadIcon } from '@datagsm/core/shared/ui/icon';
import { Notice } from '@datagsm/core/shared/ui/notice';
import { Skeleton } from '@datagsm/core/shared/ui/skeleton';
import { keepPreviousData, useQuery } from '@tanstack/react-query';

import { clientQueries } from '../api/clientQueries';
import {
  formatCount,
  formatPercent,
  getUsageAxis,
  isNearLimit,
  RATE_LIMIT_PER_MINUTE,
  USAGE_PERIODS,
} from '../lib/usage';
import type { ClientUsage, UsagePeriod } from '../model/types';

const TITLE_ID = 'client-usage-title';
// 막대 칸 높이(Figma 96)와 값이 0인 구간의 높이(Figma 2).
const CHART_HEIGHT = 96;
const MIN_BAR_HEIGHT = 2;
// 집계되지 않은 구간의 점선 막대는 값이 0이어도 점선이 보이게 이만큼은 둔다(Figma에 없음).
const MIN_UNCOVERED_BAR_HEIGHT = 8;

type BarTone = 'normal' | 'peak' | 'nearLimit';
const BAR_FILL: Record<BarTone, string> = {
  normal: 'bg-foreground-muted',
  peak: 'bg-strong',
  nearLimit: 'bg-error',
};
const BAR_OUTLINE: Record<BarTone, string> = {
  normal: 'border-foreground-muted',
  peak: 'border-strong',
  nearLimit: 'border-error',
};

const Kpi = ({ label, value, alert }: { label: string; value: string; alert?: boolean }) => (
  <div className="flex min-w-0 flex-1 flex-col gap-1 rounded border border-line px-4 py-3">
    <dt className="text-label-14 text-foreground-muted">{label}</dt>
    <dd className={cn('text-title-24', alert ? 'text-error' : 'text-foreground')}>{value}</dd>
  </div>
);

// 가장 많은 구간을 강조한다. 한도에 가까우면 그 막대를 오류색으로 칠한다(Figma "사용률 제한에 가까움").
// 요청이 하나도 없으면 강조하지 않는다.
// 서버가 집계하지 못한 구간(hasFullCoverage가 false)은 센 만큼의 높이로 두되 속이 빈 점선 막대로 그려
// 요청이 실제로 적었던 구간과 구분한다.
const UsageChart = ({ usage }: { usage: ClientUsage }) => {
  const max = Math.max(0, ...usage.series.map((point) => point.totalRequests));
  const nearLimit = isNearLimit(usage.peakUsagePercent);
  const axis = getUsageAxis(usage);
  const periodLabel = USAGE_PERIODS.find(({ value }) => value === usage.period)?.label;

  return (
    <div className="flex flex-col gap-2">
      <div
        role="img"
        aria-label={`${periodLabel ?? ''} 구간별 요청 수. 가장 많은 구간은 ${formatCount(max)}회입니다.${
          usage.hasFullCoverage ? '' : ' 집계되지 않은 구간은 점선으로 표시합니다.'
        }`}
        className="flex items-end gap-1"
        style={{ height: CHART_HEIGHT }}
      >
        {usage.series.map((point) => {
          const isPeak = max > 0 && point.totalRequests === max;
          const tone: BarTone = isPeak ? (nearLimit ? 'nearLimit' : 'peak') : 'normal';
          const covered = point.hasFullCoverage;

          return (
            <span
              key={point.from}
              data-covered={covered}
              className={cn(
                'min-w-0 flex-1 rounded-xs',
                covered ? BAR_FILL[tone] : cn('border border-dashed', BAR_OUTLINE[tone]),
              )}
              style={{
                height: Math.max(
                  covered ? MIN_BAR_HEIGHT : MIN_UNCOVERED_BAR_HEIGHT,
                  max > 0 ? (point.totalRequests / max) * CHART_HEIGHT : 0,
                ),
              }}
            />
          );
        })}
      </div>
      <div
        aria-hidden="true"
        className={cn(
          'flex gap-1 text-caption-12 whitespace-nowrap text-foreground-muted',
          axis.kind === 'spread' && 'justify-between',
        )}
      >
        {axis.labels.map((label) => (
          <span key={label} className={cn(axis.kind === 'bars' && 'min-w-0 flex-1 text-center')}>
            {label}
          </span>
        ))}
      </div>
    </div>
  );
};

interface ClientUsageSectionProps {
  clientId: string;
  period: UsagePeriod;
  onPeriodChange: (period: UsagePeriod) => void;
}

// Figma 상세 칸의 '사용량'(1074:52446)과 "사용량 7일"·"사용률 제한에 가까움".
// 사용량 API(GET /v1/clients/{clientId}/usage)는 서버 PR #521에 있다. 병합 전 서버에서는 실패 안내가 보인다.
// 기간을 바꾸는 동안에는 이전 기간 값을 두어 칸 높이가 튀지 않게 한다. 그 값은 흐리게 그리고 aria-busy로 알려
// 새 기간 값으로 읽지 않게 한다.
export const ClientUsageSection = ({
  clientId,
  period,
  onPeriodChange,
}: ClientUsageSectionProps) => {
  const { data, isPending, isPlaceholderData, refetch } = useQuery({
    ...clientQueries.usage(clientId, period),
    placeholderData: keepPreviousData,
  });

  const renderBody = () => {
    if (isPending) {
      return (
        <>
          <p role="status" className="sr-only">
            사용량을 불러오는 중입니다.
          </p>
          <div className="flex gap-2">
            <Skeleton className="h-20 flex-1" />
            <Skeleton className="h-20 flex-1" />
            <Skeleton className="h-20 flex-1" />
          </div>
          <Skeleton style={{ height: CHART_HEIGHT }} />
        </>
      );
    }

    if (!data) {
      return (
        <div className="flex items-center justify-between gap-2 rounded border border-line py-1.5 pr-1.5 pl-4">
          <p className="text-label-14 text-foreground-muted">사용량을 불러오지 못했습니다.</p>
          <Button variant="ghost" onClick={() => void refetch()}>
            <ReloadIcon />
            다시 시도
          </Button>
        </div>
      );
    }

    const nearLimit = isNearLimit(data.peakUsagePercent);

    return (
      <div className={cn('flex flex-col gap-4', isPlaceholderData && 'opacity-50')}>
        <dl className="flex gap-2">
          <Kpi label="요청" value={formatCount(data.totalRequests)} />
          <Kpi label="최고 사용률" value={formatPercent(data.peakUsagePercent)} alert={nearLimit} />
          <Kpi label="오류" value={formatPercent(data.errorRatePercent)} />
        </dl>
        <UsageChart usage={data} />
        <p className="text-label-14 text-foreground-muted">
          요청량 제한은 분당 {formatCount(RATE_LIMIT_PER_MINUTE)}회입니다.
        </p>
        {/* 서버가 기록하지 못한 구간이 있으면 합계·오류율이 일부만 센 값이다(서버 #521 recordCoverage). */}
        {!data.hasFullCoverage && (
          <Notice>
            일부 구간이 집계되지 않아 요청 수와 오류율이 실제보다 적게 보일 수 있습니다. 집계되지
            않은 구간은 점선으로 표시합니다.
          </Notice>
        )}
        {/* Figma는 한도에 가까웠던 시각('어제 18시')을 적지만 서버는 구간별 소진율을 주지 않아 기간으로 적는다. */}
        {nearLimit && (
          <Notice kind="warning">
            이 기간에 요청량 제한의 {formatPercent(data.peakUsagePercent)}까지 썼습니다. 요청을 나눠
            보내거나 캐싱하세요.
          </Notice>
        )}
      </div>
    );
  };

  return (
    <section
      aria-labelledby={TITLE_ID}
      aria-busy={isPending || isPlaceholderData}
      className="flex flex-col gap-4"
    >
      <div className="flex items-center justify-between gap-2">
        <h3 id={TITLE_ID} className="text-heading-20 text-foreground">
          사용량
        </h3>
        <div role="group" aria-label="사용량 기간" className="flex gap-1">
          {USAGE_PERIODS.map(({ value, label }) => (
            <Button
              key={value}
              variant={value === period ? 'secondary' : 'ghost'}
              aria-pressed={value === period}
              onClick={() => onPeriodChange(value)}
            >
              {label}
            </Button>
          ))}
        </div>
      </div>
      {renderBody()}
    </section>
  );
};
