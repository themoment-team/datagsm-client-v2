import { render, screen } from '@testing-library/react';
import { expect, it } from 'vitest';

import { Panel, PanelLayout } from './PanelLayout';

it.each([
  ['triple', 'grid-cols-[calc(100%*544/1648)_calc(100%*544/1648)_calc(100%*560/1648)]'],
  ['triple-collapsed', 'grid-cols-[72px_calc(50%_-_36px)_calc(50%_-_36px)]'],
  ['main-side', 'grid-cols-[minmax(0,1088fr)_minmax(0,560fr)]'],
  ['half', 'grid-cols-2'],
  ['half-collapsed', 'grid-cols-[72px_minmax(0,1fr)]'],
  ['single', 'grid-cols-1'],
  ['docs-toc', 'grid-cols-[minmax(0,320fr)_minmax(0,1088fr)_minmax(0,240fr)]'],
  ['docs-example', 'grid-cols-[minmax(0,320fr)_minmax(0,768fr)_minmax(0,560fr)]'],
  ['docs-single', 'grid-cols-[minmax(0,320fr)_minmax(0,1328fr)]'],
] as const)('%s 구성은 Figma 칸 폭의 비율로 나뉜다', (layout, columns) => {
  const { container } = render(<PanelLayout layout={layout}>칸</PanelLayout>);

  expect(container.firstChild).toHaveClass(columns);
});

it('구성을 바꾸면 칸 폭이 이어서 바뀌고, 움직임 줄이기 설정이면 바로 바뀐다', () => {
  const { container } = render(<PanelLayout layout="triple">칸</PanelLayout>);

  expect(container.firstChild).toHaveClass(
    'transition-[grid-template-columns,min-width]',
    'duration-300',
    'motion-reduce:transition-none',
  );
});

// 1008 = 1280 화면 − 사이드바 272, 1168 = 1440 화면 − 사이드바 272. 펼친 3칸은 1168보다 줄이면 목록의 이름 열이 읽히지 않는다.
it.each([
  ['main-side', 1008],
  ['half', 1008],
  ['half-collapsed', 1008],
  ['triple-collapsed', 1008],
  ['single', 1008],
  ['triple', 1168],
  ['docs-toc', 1168],
  ['docs-example', 1168],
  ['docs-single', 1168],
] as const)('%s 구성은 화면 높이로 고정되고 본문 폭 %i보다 줄지 않는다', (layout, minWidth) => {
  const { container } = render(<PanelLayout layout={layout}>칸</PanelLayout>);

  expect(container.firstChild).toHaveClass('h-dvh', `min-w-[${minWidth}px]`, 'grid-rows-1');
  expect((container.firstChild as HTMLElement).className.match(/(?<=^| )min-w-/g)).toHaveLength(1);
});

// 내용 상자 → Viewport → ScrollArea 바깥 틀
const scrollRootOf = (el: HTMLElement) => el.parentElement?.parentElement?.parentElement;

it('머리와 바닥은 스크롤 영역 밖에 고정되고 본문만 스크롤 영역 안에 있다', () => {
  render(
    <Panel
      aria-labelledby="title"
      header={<h1 id="title">관련 문서</h1>}
      footer={<a href="https://docs.datagsm.kr">문서 사이트에서 열기</a>}
    >
      <p>본문</p>
    </Panel>,
  );

  const panel = screen.getByRole('region', { name: '관련 문서' });
  expect(panel).toHaveClass('flex', 'flex-col', 'min-h-0', 'min-w-0', 'gap-8', 'py-6');

  const body = screen.getByText('본문').parentElement!;
  const scrollRoot = scrollRootOf(screen.getByText('본문'));
  expect(body).toHaveClass('px-6');
  expect(scrollRoot?.parentElement).toBe(panel);

  // 머리, 본문 스크롤 영역, 바닥 순서로 칸 바로 아래에 놓인다.
  expect([...panel.children]).toEqual([
    screen.getByRole('heading', { name: '관련 문서' }).parentElement,
    scrollRoot,
    screen.getByRole('link', { name: '문서 사이트에서 열기' }).parentElement,
  ]);
  expect(scrollRoot).not.toContainElement(screen.getByRole('heading'));
  expect(scrollRoot).not.toContainElement(screen.getByRole('link'));
});

it('기본 본문은 내용만큼 차지해서 바닥 버튼이 본문 바로 아래에 오고, 넘치면 줄어들어 스크롤된다', () => {
  render(
    <Panel aria-label="학생 상세" footer={<button>수정</button>}>
      <p>본문</p>
    </Panel>,
  );

  const scrollRoot = scrollRootOf(screen.getByText('본문'));
  expect(scrollRoot).toHaveClass('min-h-0');
  expect(scrollRoot).not.toHaveClass('flex-1');
  expect(screen.getByText('본문').parentElement).not.toHaveClass('min-h-full');
  expect(screen.getByRole('button', { name: '수정' }).parentElement).toHaveClass('shrink-0');
});

it('fill이면 본문이 남은 높이를 채워서 바닥이 칸 끝에 고정되고, 안의 요소가 남은 높이까지 늘어날 수 있다', () => {
  render(
    <Panel
      aria-label="관련 문서"
      fill
      footer={<a href="https://docs.datagsm.kr">문서 사이트에서 열기</a>}
    >
      <p>목록</p>
    </Panel>,
  );

  expect(scrollRootOf(screen.getByText('목록'))).toHaveClass('min-h-0', 'flex-1');
  expect(screen.getByText('목록').parentElement).toHaveClass('min-h-full', 'flex', 'flex-col');
});

it('기본 칸은 이름 있는 region이고, as="main"이면 본문 랜드마크가 된다', () => {
  render(
    <PanelLayout layout="half">
      <Panel aria-label="목록">목록</Panel>
      <Panel as="main" aria-label="본문">
        본문
      </Panel>
    </PanelLayout>,
  );

  expect(screen.getByRole('region', { name: '목록' })).toBeInTheDocument();
  expect(screen.getByRole('main', { name: '본문' })).toHaveTextContent('본문');
});

it('칸 이름이 없으면 타입 검사에서 막힌다', () => {
  // @ts-expect-error aria-label이나 aria-labelledby 중 하나는 반드시 넘긴다.
  const unnamed = <Panel>본문</Panel>;
  // @ts-expect-error 둘을 함께 넘기지 않는다.
  const doubleNamed = <Panel {...{ 'aria-label': '칸', 'aria-labelledby': 'title' }}>본문</Panel>;
  render(
    <>
      {unnamed}
      {doubleNamed}
    </>,
  );

  expect(screen.getAllByText('본문')).toHaveLength(2);
});

it('칸 본문은 뒤로/앞으로 가기 때 스크롤 위치를 되돌리는 영역이다', () => {
  render(
    <Panel aria-label="학생 목록">
      <p>본문</p>
    </Panel>,
  );

  expect(screen.getByText('본문').closest('[data-scroll-restore]')).not.toBeNull();
});
