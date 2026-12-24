import { act, render } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';

import { ScrollArea } from './ScrollArea';
import { SCROLL_RESTORE_TIMEOUT_MS } from './scrollRestoration';

// jsdom에는 Navigation API가 없고 스크롤 위치도 늘 0이다. 필요한 만큼만 흉내 낸다.
class FakeNavigation extends EventTarget {
  currentEntry: { key: string; url: string } | null = null;

  // Next 링크 이동은 새 화면을 그린 뒤(commit) pushState하고, 뒤로/앞으로 가기는 주소가 먼저 바뀐 뒤 그린다.
  // 테스트도 그 순서로 부른다.
  change(key: string, navigationType: 'push' | 'replace' | 'traverse', url = `/${key}`) {
    const from = this.currentEntry;
    this.currentEntry = { key, url };
    this.dispatchEvent(Object.assign(new Event('currententrychange'), { navigationType, from }));
  }
}

let navigation: FakeNavigation;
let frames: FrameRequestCallback[] = [];
let now = 0;
// 영역마다 내용이 허용하는 최대 스크롤 위치. 데이터를 불러오기 전처럼 내용이 짧은 상태를 흉내 낸다.
const maxScroll = new WeakMap<Element, number>();
const scrollTop = new WeakMap<Element, number>();
const originalScrollTop = Object.getOwnPropertyDescriptor(Element.prototype, 'scrollTop');

const flushFrames = (count = 1) => {
  for (let i = 0; i < count; i += 1) {
    const queued = frames;
    frames = [];
    queued.forEach((callback) => callback(now));
  }
};

// MutationObserver 알림(microtask)이 지나간 뒤 프레임을 돌린다.
const settle = async (count = 1) => {
  await act(async () => {});
  flushFrames(count);
};

const getViewports = (container: HTMLElement) =>
  Array.from(container.querySelectorAll<HTMLElement>('[data-scroll-restore]'));

const userScroll = (viewport: HTMLElement, top: number) => {
  viewport.scrollTop = top;
  viewport.dispatchEvent(new Event('scroll'));
};

beforeEach(() => {
  navigation = new FakeNavigation();
  const key = crypto.randomUUID();
  navigation.currentEntry = { key, url: `/${key}` };
  vi.stubGlobal('navigation', navigation);
  vi.stubGlobal('requestAnimationFrame', (callback: FrameRequestCallback) => {
    frames.push(callback);
    return frames.length;
  });
  vi.stubGlobal('cancelAnimationFrame', () => {
    frames = [];
  });
  vi.spyOn(performance, 'now').mockImplementation(() => now);
  Object.defineProperty(Element.prototype, 'scrollTop', {
    configurable: true,
    get(this: Element) {
      return scrollTop.get(this) ?? 0;
    },
    set(this: Element, value: number) {
      scrollTop.set(this, Math.min(value, maxScroll.get(this) ?? Infinity));
    },
  });
});

afterEach(() => {
  frames = [];
  now = 0;
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
  if (originalScrollTop) Object.defineProperty(Element.prototype, 'scrollTop', originalScrollTop);
});

// 칸 두 개짜리 화면. 화면이 바뀌면 칸이 새로 그려지도록 key를 바꾼다.
const Page = ({ id }: { id: string }) => (
  <div key={id} className="grid">
    <ScrollArea restoreScroll>
      <p>{id} 목록</p>
    </ScrollArea>
    <ScrollArea restoreScroll>
      <p>{id} 상세</p>
    </ScrollArea>
  </div>
);

it('뒤로 가면 칸마다 읽던 위치로 돌아간다', async () => {
  const first = navigation.currentEntry!.key;
  const { container, rerender } = render(<Page id="a" />);
  const [list, detail] = getViewports(container);
  userScroll(list!, 120);
  userScroll(detail!, 40);

  rerender(<Page id="b" />);
  navigation.change('second', 'push');
  userScroll(getViewports(container)[0]!, 300);

  navigation.change(first, 'traverse');
  rerender(<Page id="a" />);
  // Next는 화면을 그린 뒤 같은 주소로 replaceState한다. 이때 되돌리기를 멈추지 않는다.
  navigation.change(first, 'replace');
  await settle();

  expect(getViewports(container).map((viewport) => viewport.scrollTop)).toEqual([120, 40]);
});

it('새 링크로 이동한 화면은 맨 위에서 시작한다', async () => {
  const { container, rerender } = render(<Page id="a" />);
  userScroll(getViewports(container)[0]!, 120);

  rerender(<Page id="b" />);
  navigation.change(crypto.randomUUID(), 'push');
  await settle(3);

  expect(getViewports(container).map((viewport) => viewport.scrollTop)).toEqual([0, 0]);
});

it('데이터를 불러와 내용이 늘어나면 그때 위치를 맞춘다', async () => {
  const first = navigation.currentEntry!.key;
  const { container, rerender } = render(<Page id="a" />);
  userScroll(getViewports(container)[0]!, 120);

  rerender(<Page id="b" />);
  navigation.change(crypto.randomUUID(), 'push');

  navigation.change(first, 'traverse');
  rerender(<Page id="a" />);
  const [list] = getViewports(container);
  maxScroll.set(list!, 0);
  await settle();
  expect(list!.scrollTop).toBe(0);

  maxScroll.set(list!, 500);
  flushFrames();
  expect(list!.scrollTop).toBe(120);
});

it('레이아웃에 남는 영역은 새 화면이 그려진 뒤에 되돌린다', async () => {
  const first = navigation.currentEntry!.key;
  const Shell = ({ page }: { page: string }) => (
    <ScrollArea restoreScroll>
      <p key={page}>{page}</p>
    </ScrollArea>
  );
  const { container, rerender } = render(<Shell page="a" />);
  const [shell] = getViewports(container);
  userScroll(shell!, 200);

  rerender(<Shell page="b" />);
  navigation.change(crypto.randomUUID(), 'push');
  userScroll(shell!, 0);

  // 주소는 바뀌었지만 아직 이전 화면(b)이 그려져 있다.
  navigation.change(first, 'traverse');
  await settle(3);
  expect(shell!.scrollTop).toBe(0);

  rerender(<Shell page="a" />);
  await settle();
  expect(shell!.scrollTop).toBe(200);
});

it('되돌리는 중에 사용자가 스크롤하면 멈춘다', async () => {
  const first = navigation.currentEntry!.key;
  const { container, rerender } = render(<Page id="a" />);
  userScroll(getViewports(container)[0]!, 120);

  rerender(<Page id="b" />);
  navigation.change(crypto.randomUUID(), 'push');

  navigation.change(first, 'traverse');
  rerender(<Page id="a" />);
  const [list] = getViewports(container);
  maxScroll.set(list!, 0);
  await settle();

  window.dispatchEvent(new Event('wheel'));
  maxScroll.set(list!, 500);
  flushFrames();
  expect(list!.scrollTop).toBe(0);
});

it('정한 시간 안에 닿지 못하면 그만둔다', async () => {
  const first = navigation.currentEntry!.key;
  const { container, rerender } = render(<Page id="a" />);
  userScroll(getViewports(container)[0]!, 120);

  rerender(<Page id="b" />);
  navigation.change(crypto.randomUUID(), 'push');

  navigation.change(first, 'traverse');
  rerender(<Page id="a" />);
  const [list] = getViewports(container);
  maxScroll.set(list!, 0);
  await settle();

  now = SCROLL_RESTORE_TIMEOUT_MS + 1;
  flushFrames();
  maxScroll.set(list!, 500);
  flushFrames();
  expect(list!.scrollTop).toBe(0);
});

it('Navigation API가 없는 브라우저에서는 복원하지 않고 그대로 그린다', () => {
  vi.stubGlobal('navigation', undefined);
  Reflect.deleteProperty(window, 'navigation');

  const { container } = render(<Page id="a" />);

  expect(getViewports(container)).toHaveLength(2);
});
