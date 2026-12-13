import { fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';

import { getRelatedDocsColumns } from '../lib/relatedDocsColumns';
import { RelatedDocsLayout } from './RelatedDocsLayout';

// Vitest는 .mdx를 컴파일하지 못해 문서 본문 칸을 바꿔 둔다.
vi.mock('@datagsm/core/entities/doc', async (importOriginal) => ({
  ...(await importOriginal<object>()),
  DocView: () => <p>문서</p>,
}));

// jsdom은 배치를 계산하지 않으므로 본문 1648, 관련 문서 칸 544로 잰 것처럼 둔다.
beforeEach(() => {
  vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockImplementation(function (
    this: HTMLElement,
  ) {
    const width = this.style.gridTemplateColumns ? 1648 : 544;
    return { left: 272, width } as DOMRect;
  });
});

afterEach(() => {
  for (const layout of ['triple', 'half']) {
    document.cookie = `related-docs-width-${layout}=; Max-Age=0; Path=/`;
  }
});

const renderLayout = (layout: 'triple' | 'half') =>
  render(
    <RelatedDocsLayout layout={layout} path="/project/ai-harness" docsUrl="https://docs.datagsm.kr">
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

it('2등분은 반씩으로 시작하고 접으면 나머지 칸이 남은 폭을 모두 쓴다', () => {
  const { container } = renderLayout('half');
  expect(columnsOf(container)).toBe(columns('half', { collapsed: false, width: null }));

  fireEvent.click(screen.getByRole('button', { name: '관련 문서 접기' }));
  expect(columnsOf(container)).toBe(columns('half', { collapsed: true, width: null }));
});

it('키보드 ←·→는 16씩, Home·End는 최소·최대 폭으로 바꿔 저장하고 두 번 누르면 기본 폭으로 돌아가며 지운다', () => {
  const { container } = renderLayout('triple');
  const handle = screen.getByRole('separator', { name: '관련 문서 폭' });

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
