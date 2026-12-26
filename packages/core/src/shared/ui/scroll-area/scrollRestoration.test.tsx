import { act, render } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';

import { ScrollArea } from './ScrollArea';
import { SCROLL_RESTORE_TIMEOUT_MS } from './scrollRestoration';

// jsdom에는 Navigation API가 없고 스크롤 위치도 늘 0이다. 필요한 만큼만 흉내 낸다.
interface FakeEntry {
  key: string;
  url: string;
}

class FakeNavigation extends EventTarget {
  private history: FakeEntry[];
  private index = 0;

  constructor(first: FakeEntry) {
    super();
    this.history = [first];
  }

  get currentEntry() {
    return this.history[this.index]!;
  }

  entries() {
    return [...this.history];
  }

  // Next 링크 이동은 새 화면을 그린 뒤(commit) pushState하고, 뒤로/앞으로 가기는 주소가 먼저 바뀐 뒤 그린다.
  // 테스트도 그 순서로 부른다. push는 브라우저처럼 앞쪽 항목을 잘라 낸다.
  change(key: string, navigationType: 'push' | 'replace' | 'traverse', url = `/${key}`) {
    const from = this.currentEntry;
    if (navigationType === 'push') {
      this.history = [...this.history.slice(0, this.index + 1), { key, url }];
      this.index += 1;
    } else if (navigationType === 'replace') {
      this.history[this.index] = { key, url };
    } else {
      this.index = this.history.findIndex((entry) => entry.key === key);
    }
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
  const key = crypto.randomUUID();
  navigation = new FakeNavigation({ key, url: `/${key}` });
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
  // 끝나지 않은 되돌리기가 다음 테스트로 넘어가지 않게 새 이동으로 멈춘다.
  navigation.change(crypto.randomUUID(), 'push');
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
  const first = navigation.currentEntry.key;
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
  const first = navigation.currentEntry.key;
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
  const first = navigation.currentEntry.key;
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

it('복원 영역이 없는 화면을 거쳐 뒤로 가도 읽던 위치로 돌아간다', async () => {
  const first = navigation.currentEntry.key;
  const { container, rerender } = render(<Page id="a" />);
  userScroll(getViewports(container)[0]!, 120);

  // 랜딩, 카드 404처럼 ScrollArea가 하나도 없는 화면
  rerender(<main>랜딩</main>);
  navigation.change(crypto.randomUUID(), 'push');

  // traverse는 칸이 다시 그려지기 전에 지나간다.
  navigation.change(first, 'traverse');
  rerender(<Page id="a" />);
  await settle();

  expect(getViewports(container).map((viewport) => viewport.scrollTop)).toEqual([120, 0]);
});

it('되돌리는 중에 사용자가 스크롤하면 멈춘다', async () => {
  const first = navigation.currentEntry.key;
  const { container, rerender } = render(<Page id="a" />);
  userScroll(getViewports(container)[0]!, 120);

  rerender(<Page id="b" />);
  navigation.change(crypto.randomUUID(), 'push');

  navigation.change(first, 'traverse');
  rerender(<Page id="a" />);
  const [list] = getViewports(container);
  maxScroll.set(list!, 0);
  await settle();

  list!.dispatchEvent(new Event('wheel'));
  maxScroll.set(list!, 500);
  flushFrames();
  expect(list!.scrollTop).toBe(0);
});

it('복원 영역 밖을 누르면 되돌리기를 이어 가고, 영역의 틀(스크롤바)을 누르면 멈춘다', async () => {
  const first = navigation.currentEntry.key;
  const WithSearch = ({ id }: { id: string }) => (
    <>
      <input aria-label="검색" />
      <Page id={id} />
    </>
  );
  const { container, rerender, getByLabelText } = render(<WithSearch id="a" />);
  userScroll(getViewports(container)[0]!, 120);
  userScroll(getViewports(container)[1]!, 40);

  rerender(<WithSearch id="b" />);
  navigation.change(crypto.randomUUID(), 'push');

  navigation.change(first, 'traverse');
  rerender(<WithSearch id="a" />);
  const [list, detail] = getViewports(container);
  maxScroll.set(list!, 0);
  maxScroll.set(detail!, 0);
  await settle();

  getByLabelText('검색').dispatchEvent(new Event('pointerdown', { bubbles: true }));
  maxScroll.set(list!, 500);
  flushFrames();
  expect(list!.scrollTop).toBe(120);

  // 스크롤바는 영역(Viewport)과 같은 틀(Root) 안에 그려진다. jsdom은 내용이 넘치지 않아 스크롤바가 없으므로 틀을 누른다.
  detail!.parentElement!.dispatchEvent(new Event('pointerdown', { bubbles: true }));
  maxScroll.set(detail!, 500);
  flushFrames();
  expect(detail!.scrollTop).toBe(0);
});

it('정한 시간 안에 닿지 못하면 그만둔다', async () => {
  const first = navigation.currentEntry.key;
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

it('검색창에 글자를 입력해도 되돌리기를 이어 가고, 스크롤하는 키를 누르면 멈춘다', async () => {
  const first = navigation.currentEntry.key;
  const { container, rerender } = render(<Page id="a" />);
  userScroll(getViewports(container)[0]!, 120);

  rerender(<Page id="b" />);
  navigation.change(crypto.randomUUID(), 'push');

  navigation.change(first, 'traverse');
  rerender(<Page id="a" />);
  const [list] = getViewports(container);
  maxScroll.set(list!, 0);
  await settle();

  window.dispatchEvent(new KeyboardEvent('keydown', { key: 'a' }));
  maxScroll.set(list!, 500);
  flushFrames();
  expect(list!.scrollTop).toBe(120);

  userScroll(list!, 0);
  navigation.change(crypto.randomUUID(), 'push');
  navigation.change(first, 'traverse');
  maxScroll.set(list!, 0);
  rerender(<Page id="c" />);
  rerender(<Page id="a" />);
  const [restoredList] = getViewports(container);
  maxScroll.set(restoredList!, 0);
  await settle();
  window.dispatchEvent(new KeyboardEvent('keydown', { key: 'PageDown' }));
  maxScroll.set(restoredList!, 500);
  flushFrames();
  expect(restoredList!.scrollTop).toBe(0);
});

// 칸 이름(aria-label)이 있는 칸 두 개짜리 화면. showList가 false면 목록 칸이 빠져 상세 칸의 경로가 목록 칸 자리로 밀린다.
const NamedPage = ({ id, showList = true }: { id: string; showList?: boolean }) => (
  <div key={id} className="grid">
    {showList && (
      <section aria-label="목록">
        <ScrollArea restoreScroll>
          <p>목록</p>
        </ScrollArea>
      </section>
    )}
    <section aria-label="상세">
      <ScrollArea restoreScroll>
        <p>상세</p>
      </ScrollArea>
    </section>
  </div>
);

it('경로가 밀려 다른 칸의 자리에 와도 그 칸의 위치로 되돌리지 않는다', async () => {
  const first = navigation.currentEntry.key;
  const { container, rerender } = render(<NamedPage id="a" />);
  const [list, detail] = getViewports(container);
  userScroll(list!, 120);
  userScroll(detail!, 40);

  rerender(<NamedPage id="b" />);
  navigation.change(crypto.randomUUID(), 'push');

  navigation.change(first, 'traverse');
  rerender(<NamedPage id="a" showList={false} />);
  await settle();

  expect(getViewports(container).map((viewport) => viewport.scrollTop)).toEqual([0]);
});

it('칸 제목이 데이터를 불러온 뒤 정해지면 제목이 맞을 때 되돌린다', async () => {
  const first = navigation.currentEntry.key;
  const TitledPage = ({ id, title }: { id: string; title: string }) => (
    <section key={id} aria-labelledby="detail-title">
      <h2 id="detail-title">{title}</h2>
      <ScrollArea restoreScroll>
        <p>상세</p>
      </ScrollArea>
    </section>
  );
  const { container, rerender } = render(<TitledPage id="a" title="학생 상세" />);
  userScroll(getViewports(container)[0]!, 80);

  rerender(<TitledPage id="b" title="다른 화면" />);
  navigation.change(crypto.randomUUID(), 'push');

  navigation.change(first, 'traverse');
  rerender(<TitledPage id="a" title="불러오는 중" />);
  await settle();
  const [detail] = getViewports(container);
  expect(detail!.scrollTop).toBe(0);

  rerender(<TitledPage id="a" title="학생 상세" />);
  await settle();
  expect(detail!.scrollTop).toBe(80);
});

it('Navigation API가 없는 브라우저에서는 복원하지 않고 그대로 그린다', () => {
  vi.stubGlobal('navigation', undefined);
  Reflect.deleteProperty(window, 'navigation');

  const { container } = render(<Page id="a" />);

  expect(getViewports(container)).toHaveLength(2);
});
