import { expect, it } from 'vitest';

import {
  formatCheckedTime,
  formatDate,
  formatDuration,
  formatTime,
  formatUptime,
  toKoreanDate,
} from './format';

it('측정 시각(UTC)을 한국 시간으로 쓴다', () => {
  expect(formatCheckedTime('2026-11-16T01:30:12.000Z')).toBe('오전 10:30:12');
  expect(formatCheckedTime('2026-11-15T15:05:09.000Z')).toBe('오전 12:05:09');
  expect(formatCheckedTime('2026-11-16T03:00:00.000Z')).toBe('오후 12:00:00');
  expect(toKoreanDate(new Date('2026-11-15T15:00:00.000Z'))).toBe('2026-11-16');
});

it('기록 시각은 시간대를 바꾸지 않는다', () => {
  expect(formatDate('2026-09-05T23:59:00')).toBe('9월 5일');
  expect(formatTime('2026-09-05T23:59:00')).toBe('23:59');
});

it.each([
  [100, '가동률 100%'],
  [99.95, '가동률 99.95%'],
  [null, '가동률 –'],
])('가동률 %s은 %s로 쓴다', (uptime, expected) => {
  expect(formatUptime(uptime)).toBe(expected);
});

it.each([
  [30, '1분 미만'],
  [38 * 60, '38분'],
  [60 * 60, '1시간'],
  [65 * 60, '1시간 5분'],
])('%s초는 %s로 쓴다', (seconds, expected) => {
  expect(formatDuration(seconds)).toBe(expected);
});
