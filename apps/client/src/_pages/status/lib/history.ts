import type { ServerStatus } from '@datagsm/core/widgets/server-status';

import { STATUS_STYLES } from '../config/statusStyles';
import type {
  DailyStatus,
  HistoryStatus,
  HourlyStatus,
  Incident,
  ServerType,
  StatusChange,
} from '../model/types';
import { formatDate, formatDuration } from './format';

const DAY_MS = 24 * 60 * 60 * 1000;

export type CurrentStatus = Exclude<HistoryStatus, 'NO_DATA'>;

// 지금 상태는 직접 잰 결과를 따른다. 응답이 없을 때만 오늘 기록을 보고 배포 때문인지 가린다.
// 기록을 받지 못했으면 배포인지 알 수 없으므로 장애로 본다.
export const getCurrentStatus = (
  live: Pick<ServerStatus, 'state'>,
  todayChanges: StatusChange[] = [],
): CurrentStatus => {
  if (live.state === 'up') return 'OPERATIONAL';

  return todayChanges.at(-1)?.currentStatus === 'DEPLOYING' ? 'DEPLOYING' : 'OUTAGE';
};

// 그날 안에 든 장애 시간만 더한다. 자정을 넘긴 장애는 날마다 나뉜다.
// 시작 시각에는 시간대가 없으므로 날짜와 똑같이 UTC로 읽어 차이만 쓴다.
export const getOutageSeconds = (incidents: Incident[], serverType: ServerType, date: string) => {
  const dayStart = Date.parse(`${date}T00:00:00Z`);

  return incidents
    .filter((incident) => incident.serverType === serverType)
    .reduce((total, { startedAt, durationSeconds }) => {
      const start = Date.parse(`${startedAt}Z`);
      const end = start + durationSeconds * 1000;
      const overlap = Math.min(end, dayStart + DAY_MS) - Math.max(start, dayStart);

      return total + Math.max(0, overlap) / 1000;
    }, 0);
};

// 막대 툴팁이자 버튼 이름이다. 예: 11월 14일 · 장애 38분
export const getDayLabel = (
  { date, status }: DailyStatus,
  serverType: ServerType,
  incidents: Incident[],
) => {
  const label = `${formatDate(date)} · ${STATUS_STYLES[status].label}`;
  if (status !== 'OUTAGE') return label;

  const outageSeconds = getOutageSeconds(incidents, serverType, date);

  return outageSeconds > 0 ? `${label} ${formatDuration(outageSeconds)}` : label;
};

// 하루 평균 응답 시간은 API에 없어 기록이 있는 시간의 평균을 다시 평균 낸다. 기록이 없으면 null이다.
export const getAverageResponseTime = (hours: HourlyStatus[]) => {
  const times = hours.flatMap(({ averageResponseTimeMs }) => averageResponseTimeMs ?? []);
  if (times.length === 0) return null;

  return Math.round(times.reduce((sum, time) => sum + time, 0) / times.length);
};
