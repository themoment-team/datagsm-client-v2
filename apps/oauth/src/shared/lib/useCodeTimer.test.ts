import { act, renderHook } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';

import { useCodeTimer } from './useCodeTimer';

afterEach(() => {
  vi.useRealTimers();
});

it('보내기 전에는 세지 않고, 보낸 뒤 5분을 세다가 0이 되면 한 번 알린다', () => {
  vi.useFakeTimers();
  const onExpire = vi.fn();
  const { result } = renderHook(() => useCodeTimer({ onExpire }));

  expect(result.current.sent).toBe(false);

  act(() => result.current.start());
  act(() => {
    vi.advanceTimersByTime(60_000);
  });
  expect(result.current.remainingSeconds).toBe(240);

  act(() => {
    vi.advanceTimersByTime(240_000);
  });
  expect(result.current.remainingSeconds).toBe(0);
  expect(result.current.expired).toBe(true);

  act(() => {
    vi.advanceTimersByTime(10_000);
  });
  expect(onExpire).toHaveBeenCalledTimes(1);
});

it('paused면 멈추고 알리지 않는다', () => {
  vi.useFakeTimers();
  const onExpire = vi.fn();
  const { result, rerender } = renderHook(({ paused }) => useCodeTimer({ paused, onExpire }), {
    initialProps: { paused: false },
  });

  act(() => result.current.start());
  rerender({ paused: true });
  act(() => {
    vi.advanceTimersByTime(400_000);
  });

  expect(result.current.remainingSeconds).toBe(300);
  expect(onExpire).not.toHaveBeenCalled();
});

it('다시 보내면 5분부터 다시 세고, reset하면 보내기 전으로 돌아간다', () => {
  vi.useFakeTimers();
  const { result } = renderHook(() => useCodeTimer({ onExpire: vi.fn() }));

  act(() => result.current.start());
  act(() => {
    vi.advanceTimersByTime(100_000);
  });
  act(() => result.current.start());
  expect(result.current.remainingSeconds).toBe(300);

  act(() => result.current.reset());
  expect(result.current.sent).toBe(false);
});
