import { StrictMode } from 'react';

import { act, render } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';

import { IridescenceBackground } from './IridescenceBackground';
import { startIridescence } from './startIridescence';

// jsdom에는 WebGL이 없어서 호출만 기록하는 가짜 컨텍스트를 쓴다.
// 실제 WebGL처럼 loseContext 뒤에는 isContextLost가 true가 된다.
const createFakeGl = ({ compiles = true } = {}) => {
  let lost = false;
  const loseContext = vi.fn(() => {
    lost = true;
  });
  const calls: { name: string; args: unknown[] }[] = [];
  const gl = new Proxy(
    {
      VERTEX_SHADER: 1,
      FRAGMENT_SHADER: 2,
      COMPILE_STATUS: 3,
      LINK_STATUS: 4,
      getShaderParameter: () => compiles,
      getProgramParameter: () => true,
      isContextLost: () => lost,
      getShaderInfoLog: () => 'compile error',
      getExtension: (name: string) => (name === 'WEBGL_lose_context' ? { loseContext } : null),
      getUniformLocation: (_: unknown, name: string) => name,
    } as Record<string, unknown>,
    {
      get: (target, key: string) => {
        if (key in target) return target[key];
        return (...args: unknown[]) => {
          calls.push({ name: key, args });
          return {};
        };
      },
    },
  );
  const uniform = (name: string) => calls.filter((call) => call.args[0] === name).at(-1)?.args[1];
  return { gl, loseContext, calls, uniform };
};

const observers: { disconnect: ReturnType<typeof vi.fn> }[] = [];
const ObserverStub = vi.fn(function (this: { observe: () => void; disconnect: () => void }) {
  this.observe = vi.fn();
  this.disconnect = vi.fn();
  observers.push(this as never);
});

// 동작 줄이기 설정을 흉내 낸다. change 이벤트로 설정이 바뀐 상황도 만들 수 있다.
const stubMotion = (reduce: boolean) => {
  const query = Object.assign(new EventTarget(), { matches: reduce });
  vi.stubGlobal('matchMedia', vi.fn().mockReturnValue(query));
  return {
    change: (next: boolean) => {
      query.matches = next;
      query.dispatchEvent(new Event('change'));
    },
  };
};

beforeEach(() => {
  observers.length = 0;
  vi.stubGlobal('ResizeObserver', ObserverStub);
  vi.stubGlobal('IntersectionObserver', ObserverStub);
  vi.stubGlobal('requestAnimationFrame', vi.fn().mockReturnValue(1));
  vi.stubGlobal('cancelAnimationFrame', vi.fn());
  stubMotion(false);
});

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  delete document.documentElement.dataset.theme;
});

it('장식 배경이라 스크린 리더에서 숨기고, WebGL이 없으면 배경색 토큰이 대신 보인다', () => {
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null);

  const { container } = render(<IridescenceBackground className="absolute" />);
  const layer = container.firstElementChild;

  expect(layer).toHaveAttribute('aria-hidden', 'true');
  expect(layer).toHaveClass('pointer-events-none', 'bg-background', 'absolute', '-z-10');
  expect(layer).not.toHaveClass('fixed');
  expect(container.querySelector('canvas')).toBeNull();
});

// 개발 모드 StrictMode는 effect를 정리한 뒤 다시 실행한다. 같은 canvas를 다시 쓰면 잃은 컨텍스트가 돌아와
// "셰이더 컴파일에 실패했습니다"가 났다. 다시 실행할 때는 새 canvas와 새 컨텍스트로 그려야 한다.
it('StrictMode에서 effect가 다시 실행돼도 새 canvas로 다시 그린다', () => {
  const contexts = new Map<HTMLCanvasElement, ReturnType<typeof createFakeGl>>();
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockImplementation(function (
    this: HTMLCanvasElement,
  ) {
    const fake = contexts.get(this) ?? createFakeGl();
    contexts.set(this, fake);
    return fake.gl as never;
  });
  const consoleError = vi.spyOn(console, 'error');

  const { container } = render(
    <StrictMode>
      <IridescenceBackground />
    </StrictMode>,
  );

  const [first, second] = [...contexts.values()];
  expect(contexts.size).toBe(2);
  expect(first?.loseContext).toHaveBeenCalledTimes(1);
  expect(second?.calls.some((call) => call.name === 'drawArrays')).toBe(true);
  expect(second?.loseContext).not.toHaveBeenCalled();
  expect(container.querySelectorAll('canvas')).toHaveLength(1);
  expect(consoleError).not.toHaveBeenCalled();
});

it('이미 잃은 컨텍스트를 받으면 시작하지 않고 오류도 남기지 않는다', () => {
  const consoleError = vi.spyOn(console, 'error');
  const fake = createFakeGl();
  fake.loseContext();
  fake.loseContext.mockClear();
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(fake.gl as never);

  expect(startIridescence(document.createElement('canvas'))).toBeNull();
  expect(fake.calls.some((call) => call.name === 'createShader')).toBe(false);
  expect(consoleError).not.toHaveBeenCalled();
});

it('언마운트하면 애니메이션·관찰을 멈추고 WebGL 컨텍스트를 돌려준다', () => {
  const fake = createFakeGl();
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(fake.gl as never);

  const { container, unmount } = render(<IridescenceBackground />);
  expect(fake.calls.some((call) => call.name === 'drawArrays')).toBe(true);
  expect(requestAnimationFrame).toHaveBeenCalled();

  expect(container.querySelectorAll('canvas')).toHaveLength(1);

  unmount();

  expect(container.querySelector('canvas')).toBeNull();
  expect(cancelAnimationFrame).toHaveBeenCalled();
  expect(observers).toHaveLength(2);
  observers.forEach((observer) => expect(observer.disconnect).toHaveBeenCalled());
  expect(fake.loseContext).toHaveBeenCalledTimes(1);
});

it('Light가 기본이고 <html data-theme="dark">이면 Dark 톤으로 그린다', () => {
  const light = createFakeGl();
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(light.gl as never);
  startIridescence(document.createElement('canvas'))?.();
  expect(light.uniform('light')).toBe(1);

  document.documentElement.dataset.theme = 'dark';
  const dark = createFakeGl();
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(dark.gl as never);
  startIridescence(document.createElement('canvas'))?.();
  expect(dark.uniform('light')).toBe(0);
});

it('동작 줄이기 설정이면 멈춘 장면 하나만 그리고 다음 프레임을 요청하지 않는다', () => {
  stubMotion(true);
  const fake = createFakeGl();
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(fake.gl as never);

  const stop = startIridescence(document.createElement('canvas'));

  expect(fake.uniform('time')).toBe(10);
  expect(requestAnimationFrame).not.toHaveBeenCalled();
  stop?.();
});

it('셰이더를 만들지 못하면 그리지 않고 컨텍스트를 돌려준다', () => {
  vi.spyOn(console, 'error').mockImplementation(() => {});
  const fake = createFakeGl({ compiles: false });
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(fake.gl as never);

  expect(startIridescence(document.createElement('canvas'))).toBeNull();
  expect(fake.calls.some((call) => call.name === 'drawArrays')).toBe(false);
  expect(fake.loseContext).toHaveBeenCalledTimes(1);
});

it('실행 중에 테마가 바뀌면 같은 컨텍스트로 그 톤을 다시 그린다', async () => {
  const fake = createFakeGl();
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(fake.gl as never);
  vi.stubGlobal(
    'requestAnimationFrame',
    vi.fn((callback: FrameRequestCallback) => {
      callback(performance.now());
      return 0;
    }),
  );
  stubMotion(true);
  const stop = startIridescence(document.createElement('canvas'));
  const draws = () => fake.calls.filter((call) => call.name === 'drawArrays').length;
  const before = draws();
  expect(fake.uniform('light')).toBe(1);

  document.documentElement.dataset.theme = 'dark';
  await act(() => Promise.resolve());

  expect(draws()).toBeGreaterThan(before);
  expect(fake.uniform('light')).toBe(0);
  stop?.();
});

it('동작 줄이기 설정이 실행 중에 바뀌면 멈추거나 다시 움직인다', () => {
  const motion = stubMotion(false);
  const fake = createFakeGl();
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(fake.gl as never);
  const stop = startIridescence(document.createElement('canvas'));
  expect(requestAnimationFrame).toHaveBeenCalledTimes(1);

  // 켜지면 예약된 프레임을 취소하고 장면 하나만 다시 그린다.
  motion.change(true);
  expect(cancelAnimationFrame).toHaveBeenCalled();
  const frame = vi.mocked(requestAnimationFrame).mock.calls.at(-1)?.[0];
  vi.mocked(requestAnimationFrame).mockClear();
  frame?.(performance.now());
  expect(requestAnimationFrame).not.toHaveBeenCalled();

  // 꺼지면 다시 다음 프레임을 요청한다.
  motion.change(false);
  vi.mocked(requestAnimationFrame).mock.calls.at(-1)?.[0](performance.now());
  expect(requestAnimationFrame).toHaveBeenCalledTimes(2);
  stop?.();
});

it('그리는 중에 컨텍스트를 잃으면 복원을 요청하지 않고 canvas를 숨겨 단색 배경을 남긴다', () => {
  const fake = createFakeGl();
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(fake.gl as never);
  const canvas = document.createElement('canvas');
  const stop = startIridescence(canvas);

  const event = new Event('webglcontextlost', { cancelable: true });
  canvas.dispatchEvent(event);

  expect(event.defaultPrevented).toBe(false);
  expect(canvas.style.visibility).toBe('hidden');
  expect(cancelAnimationFrame).toHaveBeenCalled();
  stop?.();
});

it('배경을 시작하다 예외가 나도 화면을 깨뜨리지 않고 단색 배경으로 남긴다', () => {
  vi.spyOn(console, 'error').mockImplementation(() => {});
  const fake = createFakeGl();
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(fake.gl as never);
  vi.stubGlobal(
    'IntersectionObserver',
    vi.fn(() => {
      throw new Error('IntersectionObserver를 지원하지 않습니다.');
    }),
  );

  const { container } = render(<IridescenceBackground />);

  expect(container.firstElementChild).toHaveClass('bg-background');
  expect(container.querySelector('canvas')).toBeNull();
  expect(console.error).toHaveBeenCalled();
});

// 크기 변경 콜백을 붙잡아 테스트에서 직접 부른다. requestAnimationFrame은 부를 때마다 새 번호를 돌려줘
// 어느 프레임을 취소했는지 구분한다.
const startWithResize = () => {
  let onResize: ResizeObserverCallback = () => {};
  vi.stubGlobal(
    'ResizeObserver',
    vi.fn(function (this: ResizeObserver, callback: ResizeObserverCallback) {
      onResize = callback;
      this.observe = vi.fn();
      this.disconnect = vi.fn();
    }),
  );
  let handle = 0;
  vi.mocked(requestAnimationFrame).mockImplementation(() => ++handle);
  const fake = createFakeGl();
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(fake.gl as never);
  const canvas = document.createElement('canvas');
  const stop = startIridescence(canvas);
  const draws = () => fake.calls.filter((call) => call.name === 'drawArrays').length;
  const { uniform } = fake;
  return { canvas, stop, draws, uniform, resize: () => onResize([], {} as ResizeObserver) };
};

// canvas 크기를 바꾸면 그려 둔 장면이 지워진다. 다음 프레임까지 미루면 지워진(검은) canvas가 한 번 보여
// 창 크기를 바꾸는 동안 깜박였다. 크기를 바꾼 그 자리에서 다시 그려야 한다.
it('크기가 바뀌면 예약된 프레임을 취소하고 그 자리에서 다시 그린 뒤 애니메이션을 이어 간다', () => {
  const { stop, draws, resize } = startWithResize();
  const before = draws();

  resize();

  expect(draws()).toBe(before + 1);
  // 첫 장면이 예약한 1번 프레임을 취소하고, 다시 그린 뒤 다음 프레임(2번)을 예약한다.
  expect(cancelAnimationFrame).toHaveBeenCalledWith(1);
  expect(requestAnimationFrame).toHaveBeenCalledTimes(2);
  stop?.();
});

it('크기가 바뀌어 다시 그릴 때는 애니메이션 시간을 흘리지 않는다', () => {
  const now = vi.spyOn(performance, 'now').mockReturnValue(1000);
  const { stop, uniform, resize } = startWithResize();
  const before = uniform('time');
  now.mockReturnValue(2000);

  resize();

  expect(uniform('time')).toBe(before);
  stop?.();
});

it('멈춘 상태에서 크기가 바뀌면 한 장면만 그리고 다음 프레임을 요청하지 않는다', () => {
  stubMotion(true);
  const { stop, draws, resize } = startWithResize();
  const before = draws();

  resize();

  expect(draws()).toBe(before + 1);
  expect(requestAnimationFrame).not.toHaveBeenCalled();
  stop?.();
});

it('컨텍스트를 잃은 뒤에는 크기가 바뀌어도 다시 그리지 않는다', () => {
  const { canvas, stop, draws, resize } = startWithResize();
  canvas.dispatchEvent(new Event('webglcontextlost', { cancelable: true }));
  const before = draws();

  resize();

  expect(draws()).toBe(before);
  expect(requestAnimationFrame).toHaveBeenCalledTimes(1);
  stop?.();
});
