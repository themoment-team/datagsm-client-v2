import { describe, expect, it } from 'vitest';

import type { ClientUsage } from '../model/types';
import { formatPercent, getUsageAxis, isNearLimit } from './usage';

describe('usage', () => {
  it('사용률은 소수 한 자리까지, 값이 없으면 줄표로 쓴다', () => {
    expect(formatPercent(72)).toBe('72%');
    expect(formatPercent(0.4)).toBe('0.4%');
    expect(formatPercent(2.125)).toBe('2.1%');
    expect(formatPercent(null)).toBe('–');
  });

  it('90% 이상이면 한도에 가깝다', () => {
    expect(isNearLimit(89.9)).toBe(false);
    expect(isNearLimit(90)).toBe(true);
    expect(isNearLimit(null)).toBe(false);
  });

  it('7일은 구간 끝 날짜(한국 시간)로 이름 짓고 마지막은 오늘이다', () => {
    const point = (to: string) => ({ from: to, to, totalRequests: 0, hasFullCoverage: true });
    const usage = {
      period: '7d',
      series: [point('2026-11-09T16:00:00Z'), point('2026-11-10T15:00:00Z'), point('now')],
    } as ClientUsage;

    expect(getUsageAxis(usage)).toEqual({
      kind: 'bars',
      labels: ['11월 10일', '11월 11일', '오늘'],
    });
  });

  it('24시간은 양 끝까지 고르게 다섯 개를 둔다', () => {
    expect(getUsageAxis({ period: '24h', series: [] } as unknown as ClientUsage).labels).toEqual([
      '24시간 전',
      '18시간 전',
      '12시간 전',
      '6시간 전',
      '지금',
    ]);
  });
});
