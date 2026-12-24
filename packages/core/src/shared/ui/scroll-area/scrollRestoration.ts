// 뒤로/앞으로 가기 때 안쪽 스크롤 영역(칸 본문, 셸 본문)의 위치를 되돌린다.
// 브라우저와 Next App Router는 문서(window) 스크롤만 복원하는데, 이 앱들은 페이지를 화면 높이로 고정하고
// 칸 본문만 스크롤하기 때문이다(#52).
//
// - history 항목은 Navigation API의 entry key로 구분한다. Next는 replaceState 때 history.state의 다른 값을 지워서
//   거기에 표시를 남길 수 없고, entry key는 replaceState에도 바뀌지 않는다. Navigation API가 없는 브라우저에서는 복원하지 않는다.
// - 위치는 메모리에만 둔다. 새로고침하면 사라지고, 새 링크로 간 화면은 저장된 위치가 없어 지금처럼 맨 위에서 시작한다.
// - 영역은 body에서 그 영역까지 몇 번째 자식인지를 이은 경로로 맞춘다. 칸 이름(aria-labelledby)은 useId라서
//   다시 그릴 때마다 바뀌고, 복원 대상끼리의 순서는 관련 문서 칸을 접어 칸 하나가 빠지면 밀리기 때문이다.
// - 스크롤할 때마다 그 항목에 모든 복원 대상의 위치를 함께 적는다. 저장된 위치가 없는 영역은 맨 위로 되돌린다.

interface ScrollPosition {
  top: number;
  left: number;
}

// 영역 경로 → 위치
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

// 사용자가 직접 스크롤하기 시작하면 되돌리기를 멈춘다. 스크롤바 끌기는 pointerdown, 키보드 스크롤은 keydown이다.
const USER_INPUT_EVENTS = ['wheel', 'touchstart', 'pointerdown', 'keydown'] as const;

const TOP: ScrollPosition = { top: 0, left: 0 };

const positionsByEntry = new Map<string, ScrollPositions>();
let restore: Restore | null = null;
let trackedCount = 0;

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

const isAt = (viewport: HTMLElement, target: ScrollPosition) =>
  Math.abs(viewport.scrollTop - target.top) < 1 && Math.abs(viewport.scrollLeft - target.left) < 1;

const save = () => {
  // 되돌리는 중에 생기는 스크롤(내용이 바뀌며 줄어든 위치, 되돌리기 자체)은 적지 않는다.
  if (restore) return;
  const key = getNavigation()?.currentEntry?.key;
  if (!key) return;
  positionsByEntry.set(
    key,
    new Map(
      getViewports().map((viewport) => [
        getPath(viewport),
        { top: viewport.scrollTop, left: viewport.scrollLeft },
      ]),
    ),
  );
};

const stopRestore = () => {
  if (!restore) return;
  cancelAnimationFrame(restore.frame);
  restore.observers.forEach((observer) => observer.disconnect());
  USER_INPUT_EVENTS.forEach((type) => window.removeEventListener(type, stopRestore, true));
  restore = null;
};

const step = () => {
  if (!restore) return;
  const { targets, stale } = restore;
  const viewports = new Map(getViewports().map((viewport) => [getPath(viewport), viewport]));
  // 저장한 영역이 아직 없으면 화면이 덜 그려진 것이다(loading, 데이터를 불러온 뒤 그리는 칸 등).
  let done = [...targets.keys()].every((path) => viewports.has(path));

  viewports.forEach((viewport, path) => {
    if (stale.has(viewport)) {
      done = false;
      return;
    }
    const target = targets.get(path) ?? TOP;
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
  USER_INPUT_EVENTS.forEach((type) =>
    window.addEventListener(type, stopRestore, { capture: true, passive: true }),
  );
};

const handleEntryChange = (event: NavigationCurrentEntryChangeEvent) => {
  const entry = getNavigation()?.currentEntry;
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

  if (trackedCount === 0) navigation.addEventListener('currententrychange', handleEntryChange);
  trackedCount += 1;
  viewport.addEventListener('scroll', save, { passive: true });

  return () => {
    viewport.removeEventListener('scroll', save);
    trackedCount -= 1;
    // 되돌리던 것은 멈추지 않는다. 화면이 바뀌면 이전 화면의 영역이 모두 빠졌다가 새 영역이 들어오기 때문이다.
    if (trackedCount === 0) navigation.removeEventListener('currententrychange', handleEntryChange);
  };
};
