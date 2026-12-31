import { expect, it } from 'vitest';

import type { HourlyStatus, Incident, StatusChange } from '../model/types';
import { getAverageResponseTime, getCurrentStatus, getDayLabel, getOutageSeconds } from './history';

const change = (currentStatus: StatusChange['currentStatus']): StatusChange => ({
  changedAt: '2026-11-16T09:10:00',
  previousStatus: null,
  currentStatus,
});

const incident = (startedAt: string, durationSeconds: number): Incident => ({
  serverType: 'OPENAPI',
  serverName: 'OpenAPI',
  startedAt,
  endedAt: null,
  durationSeconds,
  ongoing: false,
});

it('응답하는 서버는 기록과 상관없이 정상이다', () => {
  expect(getCurrentStatus({ state: 'up' }, [change('OUTAGE')])).toBe('OPERATIONAL');
});

it('응답이 없으면 마지막 기록이 배포 중일 때만 배포 중이고 나머지는 장애다', () => {
  expect(getCurrentStatus({ state: 'down' }, [change('DEPLOYING')])).toBe('DEPLOYING');
  expect(getCurrentStatus({ state: 'down' }, [change('DEPLOYING'), change('OPERATIONAL')])).toBe(
    'OUTAGE',
  );
  expect(getCurrentStatus({ state: 'down' })).toBe('OUTAGE');
});

it('자정을 넘긴 장애는 날마다 그날에 든 시간만 센다', () => {
  const incidents = [incident('2026-11-14T23:50:00', 30 * 60)];

  expect(getOutageSeconds(incidents, 'OPENAPI', '2026-11-14')).toBe(10 * 60);
  expect(getOutageSeconds(incidents, 'OPENAPI', '2026-11-15')).toBe(20 * 60);
  expect(getOutageSeconds(incidents, 'OPENAPI', '2026-11-16')).toBe(0);
  expect(getOutageSeconds(incidents, 'WEB', '2026-11-14')).toBe(0);
});

it('막대 이름은 장애일 때만 시간을 붙이고, 장애 목록에 없으면 시간을 뺀다', () => {
  const incidents = [incident('2026-11-14T14:02:00', 38 * 60)];
  const outage = { date: '2026-11-14', status: 'OUTAGE', uptime: 97.36 } as const;

  expect(getDayLabel(outage, 'OPENAPI', incidents)).toBe('11월 14일 · 장애 38분');
  expect(getDayLabel(outage, 'OPENAPI', [])).toBe('11월 14일 · 장애');
  expect(getDayLabel({ ...outage, status: 'NO_DATA' }, 'OPENAPI', incidents)).toBe(
    '11월 14일 · 기록 없음',
  );
});

it('평균 응답 시간은 기록이 있는 시간만 평균 낸다', () => {
  const hour = (averageResponseTimeMs: number | null): HourlyStatus => ({
    hour: 0,
    status: 'OPERATIONAL',
    uptime: 100,
    averageResponseTimeMs,
  });

  expect(getAverageResponseTime([hour(60), hour(null), hour(81)])).toBe(71);
  expect(getAverageResponseTime([hour(null)])).toBeNull();
});
