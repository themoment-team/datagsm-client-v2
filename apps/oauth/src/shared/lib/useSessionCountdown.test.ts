import { act, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';

import { useSessionCountdown } from './useSessionCountdown';

beforeEach(() => {
  vi.useFakeTimers({ now: 1_000_000 });
});

afterEach(() => {
  sessionStorage.clear();
  vi.useRealTimers();
});

it('받은 남은 시간부터 1초씩 센다', () => {
  const { result } = renderHook(() => useSessionCountdown('t', 600));

  act(() => {
    vi.advanceTimersByTime(3000);
  });

  expect(result.current).toBe(597);
});

it('같은 토큰으로 다시 열면(새로고침) 처음 계산한 마감 시각을 이어 쓴다', () => {
  const first = renderHook(() => useSessionCountdown('t', 600));
  act(() => {
    vi.advanceTimersByTime(120_000);
  });
  first.unmount();

  // 서버는 조회할 때마다 전체 TTL(600초)을 다시 준다.
  const second = renderHook(() => useSessionCountdown('t', 600));
  act(() => {
    vi.advanceTimersByTime(0);
  });

  expect(second.result.current).toBe(480);
});

it('서버가 준 값이 저장된 마감보다 이르면 서버 값을 쓴다', () => {
  renderHook(() => useSessionCountdown('t', 600)).unmount();

  const { result } = renderHook(() => useSessionCountdown('t', 30));
  act(() => {
    vi.advanceTimersByTime(0);
  });

  expect(result.current).toBe(30);
});

it('토큰이 다르면 따로 센다', () => {
  renderHook(() => useSessionCountdown('a', 10)).unmount();

  const { result } = renderHook(() => useSessionCountdown('b', 600));
  act(() => {
    vi.advanceTimersByTime(0);
  });

  expect(result.current).toBe(600);
});

it('sessionStorage를 쓸 수 없어도 카운트다운은 돈다', () => {
  const spy = vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
    throw new Error('blocked');
  });
  const { result } = renderHook(() => useSessionCountdown('t', 600));

  act(() => {
    vi.advanceTimersByTime(2000);
  });

  expect(result.current).toBe(598);
  spy.mockRestore();
});
