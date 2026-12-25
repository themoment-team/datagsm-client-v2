// 뒤로/앞으로 가기 때 안쪽 스크롤 영역(칸 본문, 셸 본문)의 위치를 되돌린다.
// 브라우저와 Next App Router는 문서(window) 스크롤만 복원하는데, 이 앱들은 페이지를 화면 높이로 고정하고
// 칸 본문만 스크롤하기 때문이다(#52).
//
// - history 항목은 Navigation API의 entry key로 구분한다. Next는 replaceState 때 history.state의 다른 값을 지워서
//   거기에 표시를 남길 수 없고, entry key는 replaceState에도 바뀌지 않는다. Navigation API가 없는 브라우저에서는 복원하지 않는다.
// - 위치는 메모리에만 둔다. 새로고침하면 사라지고, 새 링크로 간 화면은 저장된 위치가 없어 지금처럼 맨 위에서 시작한다.
// - 영역은 body에서 그 영역까지 몇 번째 자식인지를 이은 경로와 칸 이름(셸은 '본문', 칸은 제목 글자)으로 맞춘다.
//   aria-labelledby의 id는 useId라서 다시 그릴 때마다 바뀌므로 id가 아니라 가리키는 글자를 쓴다.
//   경로만 쓰면 칸 앞에 조건부 요소가 생겨 경로가 밀렸을 때 다른 칸의 위치로 조용히 되돌린다. 이름이 다르면 되돌리지 않는다.
//   복원 대상끼리의 순서를 쓰지 않는 것은 관련 문서 칸을 접으면 칸 하나가 빠져 순서가 밀리기 때문이다.
// - 스크롤한 영역의 위치만 그 항목에 적는다. 저장된 위치가 없는 영역은 맨 위로 되돌린다.

interface ScrollPosition {
  top: number;
  left: number;
}

// 영역 키(경로 + 칸 이름) → 위치
type ScrollPositions = Map<string, ScrollPosition>;

interface Restore {
  targets: ScrollPositions;
  // 이동 전 화면의 영역. 셸 본문처럼 레이아웃에 있어 남는 영역은 안 내용이 바뀐 뒤(Next가 새 화면을 그린 뒤)부터 되돌린다.
  // 이동 직후에는 아직 이전 화면이 그려져 있어서, 그때 맞추면 엉뚱한 화면에서 끝난 것으로 보기 때문이다.
  stale: Set<Element>;
  observers: MutationObserver[];
  deadline: number;
  frame: number;
}

export const SCROLL_RESTORE_ATTRIBUTE = 'data-scroll-restore';

// 데이터를 불러와 내용이 늘어나면 그때 다시 맞춘다. 이 시간 안에 닿지 못하면 그만둔다.
export const SCROLL_RESTORE_TIMEOUT_MS = 5000;

// 사용자가 복원 영역을 직접 스크롤하기 시작하면 되돌리기를 멈춘다. 스크롤바 끌기는 pointerdown이다.
// 영역 밖(검색창, 버튼)을 누른 것은 스크롤이 아니다. 거기서 멈추면 아직 맞추지 못한 칸이 맨 위에 남는다.
const USER_SCROLL_EVENTS = ['wheel', 'touchstart', 'pointerdown'] as const;

// 키보드는 스크롤하는 키만 본다. 검색창 입력처럼 스크롤과 상관없는 키로 멈추면 칸 일부만 되돌린 채 남는다.
// 입력 칸 안의 같은 키(커서 이동, 띄어쓰기)도 스크롤이 아니다.
const USER_SCROLL_KEYS = new Set([
  'ArrowUp',
  'ArrowDown',
  'ArrowLeft',
  'ArrowRight',
  'PageUp',
  'PageDown',
  'Home',
  'End',
  ' ',
]);

const TOP: ScrollPosition = { top: 0, left: 0 };

const positionsByEntry = new Map<string, ScrollPositions>();
let restore: Restore | null = null;
// currententrychange를 받는 Navigation. 한 번 등록하면 지우지 않는다.
// 복원 영역이 없는 화면(랜딩, 카드 404)을 거쳐 뒤로 가면 traverse가 영역이 다시 그려지기 전에 지나가기 때문이다.
let listeningNavigation: Navigation | null = null;

const getNavigation = (): Navigation | undefined =>
  'navigation' in window ? window.navigation : undefined;

const getViewports = () =>
  Array.from(document.querySelectorAll<HTMLElement>(`[${SCROLL_RESTORE_ATTRIBUTE}]`));

const getPath = (element: Element) => {
  const indexes: number[] = [];
  let node: Element = element;
  while (node !== document.body && node.parentElement) {
    indexes.unshift(Array.prototype.indexOf.call(node.parentElement.children, node));
    node = node.parentElement;
  }
  return indexes.join('/');
};

// 영역이나 그 영역을 담은 칸의 이름. Panel은 칸 이름을 반드시 받고, 셸 본문은 영역 자신이 이름('본문')을 가진다.
const getName = (viewport: Element) => {
  const labelled = viewport.closest('[aria-label], [aria-labelledby]');
  const ids = labelled?.getAttribute('aria-labelledby');
  if (ids) {
    return ids
      .split(/\s+/)
      .map((id) => document.getElementById(id)?.textContent ?? '')
      .join(' ')
      .trim();
  }
  return labelled?.getAttribute('aria-label') ?? '';
};

const getKey = (viewport: Element) => `${getPath(viewport)}#${getName(viewport)}`;

const isAt = (viewport: HTMLElement, target: ScrollPosition) =>
  Math.abs(viewport.scrollTop - target.top) < 1 && Math.abs(viewport.scrollLeft - target.left) < 1;

const save = (viewport: HTMLElement) => {
  // 되돌리는 중에 생기는 스크롤(내용이 바뀌며 줄어든 위치, 되돌리기 자체)은 적지 않는다.
  if (restore) return;
  const entryKey = getNavigation()?.currentEntry?.key;
  if (!entryKey) return;
  let positions = positionsByEntry.get(entryKey);
  if (!positions) {
    positions = new Map();
    positionsByEntry.set(entryKey, positions);
  }
  positions.set(getKey(viewport), { top: viewport.scrollTop, left: viewport.scrollLeft });
};

// 뒤로 간 뒤 새로 이동하면 앞쪽 항목은 history에서 잘린다. 다시 갈 수 없는 항목의 위치를 지운다.
const pruneEntries = (navigation: Navigation) => {
  const keys = new Set(navigation.entries().map((entry) => entry.key));
  positionsByEntry.forEach((_, key) => {
    if (!keys.has(key)) positionsByEntry.delete(key);
  });
};

// 영역이나 그 스크롤바를 눌렀는지 본다. 스크롤바는 영역과 같은 틀(ScrollArea Root) 안에 있다.
const stopOnAreaInput = (event: Event) => {
  const target = event.target;
  if (!(target instanceof Node)) return;
  if (getViewports().some((viewport) => viewport.parentElement?.contains(target))) stopRestore();
};

const stopOnScrollKey = (event: KeyboardEvent) => {
  const target = event.target;
  if (
    target instanceof HTMLElement &&
    target.closest('input, textarea, select, [contenteditable]')
  ) {
    return;
  }
  if (USER_SCROLL_KEYS.has(event.key)) stopRestore();
};

const stopRestore = () => {
  if (!restore) return;
  cancelAnimationFrame(restore.frame);
  restore.observers.forEach((observer) => observer.disconnect());
  USER_SCROLL_EVENTS.forEach((type) => window.removeEventListener(type, stopOnAreaInput, true));
  window.removeEventListener('keydown', stopOnScrollKey, true);
  restore = null;
};

const step = () => {
  if (!restore) return;
  const { targets, stale } = restore;
  const viewports = new Map(getViewports().map((viewport) => [getKey(viewport), viewport]));
  // 저장한 영역이 아직 없으면 화면이 덜 그려진 것이다(loading, 데이터를 불러온 뒤 정해지는 칸 제목 등).
  let done = [...targets.keys()].every((key) => viewports.has(key));

  viewports.forEach((viewport, key) => {
    if (stale.has(viewport)) {
      done = false;
      return;
    }
    const target = targets.get(key) ?? TOP;
    if (isAt(viewport, target)) return;
    viewport.scrollTop = target.top;
    viewport.scrollLeft = target.left;
    // 내용이 아직 짧아 닿지 못했으면 다음 프레임에 다시 맞춘다.
    if (!isAt(viewport, target)) done = false;
  });

  if (done || performance.now() > restore.deadline) {
    stopRestore();
    return;
  }
  restore.frame = requestAnimationFrame(step);
};

const startRestore = (key: string) => {
  stopRestore();
  const stale = new Set<Element>(getViewports());
  const observers = [...stale].map((viewport) => {
    const observer = new MutationObserver(() => {
      stale.delete(viewport);
      observer.disconnect();
    });
    observer.observe(viewport, { childList: true, subtree: true });
    return observer;
  });

  restore = {
    targets: positionsByEntry.get(key) ?? new Map(),
    stale,
    observers,
    deadline: performance.now() + SCROLL_RESTORE_TIMEOUT_MS,
    frame: requestAnimationFrame(step),
  };
  USER_SCROLL_EVENTS.forEach((type) =>
    window.addEventListener(type, stopOnAreaInput, { capture: true, passive: true }),
  );
  window.addEventListener('keydown', stopOnScrollKey, { capture: true, passive: true });
};

const handleEntryChange = (event: NavigationCurrentEntryChangeEvent) => {
  const navigation = getNavigation();
  if (!navigation) return;
  pruneEntries(navigation);
  const entry = navigation.currentEntry;
  if (event.navigationType === 'traverse' && entry) {
    startRestore(entry.key);
    return;
  }
  // Next는 뒤로/앞으로 가기 화면을 그린 뒤 같은 주소로 replaceState하고, refresh·Server Function 뒤에도 그렇게 한다.
  // 같은 화면이므로 되돌리기를 이어 간다.
  if (event.navigationType === 'replace' && event.from.url === entry?.url) return;
  // 새 이동(push, 다른 주소로 replace, reload)이면 되돌리던 것을 멈춘다. 새 링크로 간 화면은 맨 위에서 시작한다.
  stopRestore();
};

// 스크롤 영역 하나를 복원 대상으로 등록한다. 돌려주는 함수로 등록을 푼다.
// 영역에는 SCROLL_RESTORE_ATTRIBUTE가 붙어 있어야 한다.
export const trackScrollRestoration = (viewport: HTMLElement) => {
  const navigation = getNavigation();
  if (!navigation) return () => {};

  if (listeningNavigation !== navigation) {
    navigation.addEventListener('currententrychange', handleEntryChange);
    listeningNavigation = navigation;
  }
  const handleScroll = () => save(viewport);
  viewport.addEventListener('scroll', handleScroll, { passive: true });

  return () => {
    // 되돌리던 것은 멈추지 않는다. 화면이 바뀌면 이전 화면의 영역이 모두 빠졌다가 새 영역이 들어오기 때문이다.
    viewport.removeEventListener('scroll', handleScroll);
  };
};
