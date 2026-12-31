import { afterEach, beforeEach, expect, it, vi } from 'vitest';

import {
  compareDate,
  formatDate,
  formatLongDate,
  getApiKeyName,
  getApiKeyStatus,
  getDialogName,
  getExtendedExpiresAt,
  isRenewalPeriodOver,
} from './apiKeyDisplay';

beforeEach(() => {
  vi.useFakeTimers({ now: new Date('2026-07-20T12:00:00+09:00') });
});

afterEach(() => {
  vi.useRealTimers();
});

it.each([
  ['2026-07-20T11:59:59', 0, 'expired'],
  // 하루가 안 남은 키도 expiresInDays는 0이지만 아직 쓸 수 있다.
  ['2026-07-20T12:00:01.123456789', 0, 'expiringSoon'],
  ['2026-07-30T12:00', 10, 'expiringSoon'],
  ['2026-07-31T12:00:00', 11, 'active'],
])('만료 시각이 %s이고 %i일 남았으면 %s이다', (expiresAt, expiresInDays, status) => {
  expect(getApiKeyStatus({ expiresAt, expiresInDays })).toBe(status);
});

it('설명이 없으면 ID로 부른다', () => {
  expect(getApiKeyName({ id: 3, description: 'test' })).toBe('test');
  expect(getApiKeyName({ id: 3, description: null })).toBe('API 키 3');
  expect(getApiKeyName({ id: 3, description: ' ' })).toBe('API 키 3');
});

it('창 제목에 넣을 이름은 40자까지만 보인다', () => {
  expect(getDialogName({ id: 3, description: '가'.repeat(40) })).toBe('가'.repeat(40));
  expect(getDialogName({ id: 3, description: '가'.repeat(500) })).toBe(`${'가'.repeat(40)}…`);
});

it('이모지가 40자 경계에 걸려도 깨지지 않는다', () => {
  const name = `${'가'.repeat(39)}🔑`;

  expect(getDialogName({ id: 3, description: name })).toBe(name);
  expect(getDialogName({ id: 3, description: `${name}나` })).toBe(`${name}…`);
});

it.each([
  ['2026-07-05T12:00:00', false],
  ['2026-07-05T11:59:59', true],
])('만료 시각이 %s이면 갱신 기간이 지났는지는 %s이다', (expiresAt, expected) => {
  expect(isRenewalPeriodOver({ expiresAt })).toBe(expected);
});

it('새 만료 시각은 지금부터 센 한국 시각이다', () => {
  expect(getExtendedExpiresAt(30)).toBe('2026-08-19T12:00:00');
});

it('만료일은 시각을 빼고 날짜로 비교한다', () => {
  expect(compareDate('2026-08-18T23:59:59', '2026-08-19T00:00:00')).toBeLessThan(0);
  expect(compareDate('2026-08-19T00:00:00', '2026-08-19T23:59:59')).toBe(0);
  expect(compareDate('2027-01-01T00:00:00', '2026-12-31T23:59:59')).toBeGreaterThan(0);
});

it('서버가 준 날짜를 그대로 쓴다', () => {
  expect(formatDate('2026-08-02T00:30:00')).toBe('2026.08.02');
  expect(formatLongDate('2026-08-02T00:30:00')).toBe('2026년 8월 2일');
});
