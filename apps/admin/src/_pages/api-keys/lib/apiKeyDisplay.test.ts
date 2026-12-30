import { afterEach, beforeEach, expect, it, vi } from 'vitest';

import {
  formatDate,
  formatLongDate,
  getApiKeyName,
  getApiKeyStatus,
  getDialogName,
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

it('서버가 준 날짜를 그대로 쓴다', () => {
  expect(formatDate('2026-08-02T00:30:00')).toBe('2026.08.02');
  expect(formatLongDate('2026-08-02T00:30:00')).toBe('2026년 8월 2일');
});
