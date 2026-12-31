import { act, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';

import { getRelatedDocsColumns } from '../lib/relatedDocsColumns';
import { RelatedDocsLayout } from './RelatedDocsLayout';

// Vitest는 .mdx를 컴파일하지 못해 문서 본문 칸을 바꿔 둔다.
vi.mock('@datagsm/core/entities/doc', async (importOriginal) => ({
  ...(await importOriginal<object>()),
  DocView: () => <p>문서</p>,
}));

// jsdom은 배치를 계산하지 않으므로 본문(칸 폭 style이 있는 요소)을 layoutWidth로 잰 것처럼 둔다.
let layoutWidth = 1648;
// jsdom에는 ResizeObserver가 없어 창 크기 변화를 resizeWindow로 알린다.
const resizeCallbacks: (() => void)[] = [];
const resizeWindow = (width: number) => {
  layoutWidth = width;
  act(() => resizeCallbacks.forEach((callback) => callback()));
};

// jsdom에는 matchMedia가 없다. 1440보다 좁은 화면인지는 setNarrow로 정한다.
let narrow = false;
const mediaCallbacks = new Set<() => void>();
const setNarrow = (next: boolean) => {
  narrow = next;
  act(() => mediaCallbacks.forEach((callback) => callback()));
};

beforeEach(() => {
  layoutWidth = 1648;
  narrow = false;
  mediaCallbacks.clear();
  vi.stubGlobal('matchMedia', () => ({
    matches: narrow,
    addEventListener: (_: string, callback: () => void) => mediaCallbacks.add(callback),
    removeEventListener: (_: string, callback: () => void) => mediaCallbacks.delete(callback),
  }));
  resizeCallbacks.length = 0;
  vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockImplementation(function (
    this: HTMLElement,
  ) {
    return { left: 272, width: this.style.gridTemplateColumns ? layoutWidth : 0 } as DOMRect;
  });
  vi.stubGlobal(
    'ResizeObserver',
    class {
      constructor(callback: () => void) {
        resizeCallbacks.push(callback);
      }
      observe() {}
      disconnect() {}
    },
  );
});

afterEach(() => {
  vi.unstubAllGlobals();
  for (const layout of ['triple', 'half']) {
    document.cookie = `related-docs-width-${layout}=; Max-Age=0; Path=/`;
    document.documentElement.style.removeProperty(`--related-docs-width-${layout}`);
  }
});

const renderLayout = (layout: 'triple' | 'half') =>
  render(
    <RelatedDocsLayout layout={layout} path="/project/ai-harness" docsBasePath="/docs">
      <section aria-label="목록" />
      {layout === 'triple' && <section aria-label="상세" />}
    </RelatedDocsLayout>,
  );

const columnsOf = (container: HTMLElement) =>
  (container.firstElementChild as HTMLElement).style.gridTemplateColumns;

// jsdom은 calc()를 정리해서 저장하므로 기대값도 같은 방법으로 정리해 비교한다.
const columns = (...args: Parameters<typeof getRelatedDocsColumns>) => {
  const element = document.createElement('div');
  element.style.gridTemplateColumns = getRelatedDocsColumns(...args);
  return element.style.gridTemplateColumns;
};
const tripleDefault = () => columns('triple', { collapsed: false, width: null });

it('3칸은 Figma 비율로 시작하고 접으면 72와 반씩으로 바뀌며 폭 손잡이를 숨긴다', () => {
  const { container } = renderLayout('triple');
  expect(columnsOf(container)).toBe(tripleDefault());

  fireEvent.click(screen.getByRole('button', { name: '관련 문서 접기' }));
  expect(columnsOf(container)).toBe(columns('triple', { collapsed: true, width: null }));
  expect(screen.queryByRole('separator')).not.toBeInTheDocument();
});

it('1440보다 좁은 화면은 관련 문서 칸을 접은 채로 시작하고, 넓어지면 펼친다', () => {
  narrow = true;
  const { container } = renderLayout('triple');
  expect(screen.getByRole('button', { name: '관련 문서 펼치기' })).toBeInTheDocument();
  expect(columnsOf(container)).toBe(columns('triple', { collapsed: true, width: null }));
  expect(container.firstChild).toHaveAttribute('data-panel-layout', 'triple-collapsed');

  setNarrow(false);
  expect(columnsOf(container)).toBe(tripleDefault());
  expect(container.firstChild).toHaveAttribute('data-panel-layout', 'triple');
});

it('사용자가 접거나 펼친 뒤에는 화면 폭이 바뀌어도 그 선택을 지킨다', () => {
  narrow = true;
  renderLayout('triple');

  fireEvent.click(screen.getByRole('button', { name: '관련 문서 펼치기' }));
  expect(screen.getByRole('button', { name: '관련 문서 접기' })).toBeInTheDocument();

  setNarrow(false);
  setNarrow(true);
  expect(screen.getByRole('button', { name: '관련 문서 접기' })).toBeInTheDocument();
});

it('2등분은 반씩으로 시작하고 접으면 나머지 칸이 남은 폭을 모두 쓴다', () => {
  const { container } = renderLayout('half');
  expect(columnsOf(container)).toBe(columns('half', { collapsed: false, width: null }));

  fireEvent.click(screen.getByRole('button', { name: '관련 문서 접기' }));
  expect(columnsOf(container)).toBe(columns('half', { collapsed: true, width: null }));
});

it('키보드 ←·→는 16씩, Home·End는 최소·최대 폭으로 바꿔 저장하고 두 번 누르면 기본 폭으로 돌아가며 지운다', () => {
  const { container } = renderLayout('triple');
  const handle = screen.getByRole('separator', { name: '관련 문서 폭' });

  expect(handle).toHaveAttribute('aria-valuenow', '544');
  fireEvent.keyDown(handle, { key: 'ArrowRight' });
  expect(columnsOf(container)).toBe(columns('triple', { collapsed: false, width: 560 }));
  expect(handle).toHaveAttribute('aria-valuenow', '560');
  expect(document.cookie).toContain('related-docs-width-triple=560');

  fireEvent.keyDown(handle, { key: 'End' });
  expect(columnsOf(container)).toBe(columns('triple', { collapsed: false, width: 848 }));
  fireEvent.keyDown(handle, { key: 'Home' });
  expect(columnsOf(container)).toBe(columns('triple', { collapsed: false, width: 320 }));

  fireEvent.doubleClick(handle);
  expect(columnsOf(container)).toBe(tripleDefault());
  expect(document.cookie).not.toContain('related-docs-width-triple');
});

it('손잡이를 끌면 본문 왼쪽 끝에서 포인터까지가 관련 문서 칸 폭이 되고 놓을 때 저장한다', () => {
  const { container } = renderLayout('half');
  const handle = screen.getByRole('separator', { name: '관련 문서 폭' });
  handle.setPointerCapture = vi.fn();
  handle.hasPointerCapture = () => true;

  fireEvent.pointerDown(handle, { button: 0, pointerId: 1 });
  expect(container.firstElementChild).toHaveClass('transition-none');
  fireEvent.pointerMove(handle, { pointerId: 1, clientX: 972 });
  expect(columnsOf(container)).toBe(columns('half', { collapsed: false, width: 700 }));
  expect(document.cookie).not.toContain('related-docs-width-half');
  fireEvent.pointerUp(handle, { pointerId: 1 });
  expect(document.cookie).toContain('related-docs-width-half=700');
  expect(container.firstElementChild).not.toHaveClass('transition-none');
});

it('칸 구성이 바뀌면 그 구성에서 조절한 폭을 쓴다', () => {
  const renderWith = (layout: 'triple' | 'half') => (
    <RelatedDocsLayout layout={layout} path="/project/ai-harness" docsBasePath="/docs">
      <section aria-label="목록" />
    </RelatedDocsLayout>
  );
  const { container, rerender } = render(renderWith('half'));

  fireEvent.keyDown(screen.getByRole('separator', { name: '관련 문서 폭' }), { key: 'Home' });
  expect(columnsOf(container)).toBe(columns('half', { collapsed: false, width: 320 }));

  rerender(renderWith('triple'));
  expect(columnsOf(container)).toBe(tripleDefault());

  rerender(renderWith('half'));
  expect(columnsOf(container)).toBe(columns('half', { collapsed: false, width: 320 }));
});

it('칸 폭 애니메이션을 기다리지 않고 키를 연달아 누르면 움직임이 쌓인다', () => {
  const { container } = renderLayout('triple');
  const handle = screen.getByRole('separator', { name: '관련 문서 폭' });

  fireEvent.keyDown(handle, { key: 'ArrowRight' });
  fireEvent.keyDown(handle, { key: 'ArrowRight' });
  fireEvent.keyDown(handle, { key: 'ArrowRight' });

  expect(columnsOf(container)).toBe(columns('triple', { collapsed: false, width: 592 }));
  expect(handle).toHaveAttribute('aria-valuenow', '592');
});

it('창이 줄어 정한 폭이 다 보이지 않으면 aria-valuenow와 키보드가 보이는 폭에서 시작한다', () => {
  const { container } = renderLayout('triple');
  const handle = screen.getByRole('separator', { name: '관련 문서 폭' });
  fireEvent.keyDown(handle, { key: 'End' });
  expect(handle).toHaveAttribute('aria-valuenow', '848');

  // 본문 1264에서 3칸 관련 문서 칸은 1264 - 800 = 464까지만 보인다.
  resizeWindow(1264);
  expect(handle).toHaveAttribute('aria-valuenow', '464');
  expect(handle).toHaveAttribute('aria-valuemax', '464');

  fireEvent.keyDown(handle, { key: 'ArrowLeft' });
  expect(columnsOf(container)).toBe(columns('triple', { collapsed: false, width: 448 }));
  expect(handle).toHaveAttribute('aria-valuenow', '448');
  expect(document.cookie).toContain('related-docs-width-triple=448');
});

it('저장한 폭으로 시작하면 aria-valuenow와 키보드가 그 폭에서 시작한다', () => {
  document.documentElement.style.setProperty('--related-docs-width-half', '700px');
  const { container } = renderLayout('half');
  const handle = screen.getByRole('separator', { name: '관련 문서 폭' });
  expect(handle).toHaveAttribute('aria-valuenow', '700');

  fireEvent.keyDown(handle, { key: 'ArrowLeft' });
  expect(columnsOf(container)).toBe(columns('half', { collapsed: false, width: 684 }));
});
