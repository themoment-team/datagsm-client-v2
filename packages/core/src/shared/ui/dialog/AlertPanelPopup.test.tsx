import { PanelLayout } from '@datagsm/core/shared/ui/panel-layout';
import { render, screen } from '@testing-library/react';
import type { ComponentProps } from 'react';
import { expect, it } from 'vitest';

import { Dialog } from './Dialog';

const renderDialogOver = async (layout: ComponentProps<typeof PanelLayout>['layout']) => {
  const { container } = render(
    <PanelLayout layout={layout}>
      <div />
    </PanelLayout>,
  );
  render(
    <Dialog open onClose={() => {}} title="오른쪽 카드" actions={null}>
      본문
    </Dialog>,
  );
  const dialog = await screen.findByRole('dialog', { name: '오른쪽 카드' });
  const grid = container.firstElementChild!;
  const portalClasses = [...dialog.parentElement!.classList];
  // 칸 구성에 맞는 :has() 식이 있으면 그 식, 없으면 기본 식이 적용된다.
  const cardWidth =
    portalClasses.find((name) => {
      const selector = name.match(/^\[(body:has\(.+?\]\))_&\]:/)?.[1];
      return selector && document.querySelector(selector);
    }) ?? portalClasses.find((name) => name.startsWith('[--card-width:'));

  return { gridClass: grid.className, cardWidth };
};

// 오른쪽 카드 모달의 폭 식은 PanelLayout의 칸 비율과 최소 폭을 옮겨 적은 것이다(Tailwind 클래스라 상수로 나눌 수 없다).
// AppShell 안에서 오른쪽 칸이 카드 자리인 구성의 비율·최소 폭을 바꾸면 이 테스트가 실패해 두 곳을 함께 고치게 한다.
it.each(['triple', 'main-side'] as const)(
  '창 폭 식이 PanelLayout %s의 오른쪽 칸 비율과 최소 폭을 그대로 쓴다',
  async (layout) => {
    const { gridClass, cardWidth } = await renderDialogOver(layout);
    // triple은 접힌 구성과 폭이 이어서 바뀌도록 비율을 fr 대신 calc(100%*544/1648) 백분율로 적는다.
    const columns = [...gridClass.matchAll(/minmax\(0,(\d+)fr\)|calc\(100%\*(\d+)\/\d+\)/g)].map(
      ([, fr, percent]) => Number(fr ?? percent),
    );
    const minWidth = gridClass.match(/(?:^| )min-w-\[(\d+)px\]/)?.[1];

    // 화면이 카드 최소 폭보다 좁아도 창이 화면 밖으로 밀리지 않게 화면 폭으로 상한을 둔다.
    expect(cardWidth).toContain('[--card-width:min(100%,');
    expect(cardWidth).toContain(`max(${minWidth}px,`);
    expect(cardWidth).toContain(`*${columns.at(-1)}/${columns.reduce((a, b) => a + b, 0)}`);
  },
);

it.each(['triple-collapsed', 'half-collapsed'] as const)(
  '%s에서는 창 폭이 접힌 칸 72를 뺀 나머지의 절반이다',
  async (layout) => {
    const { gridClass, cardWidth } = await renderDialogOver(layout);

    expect(gridClass).toContain('min-w-[1008px] grid-cols-[72px_');
    expect(cardWidth).toContain('calc((max(1008px,100%_-_--spacing(68))_-_72px)/2)');
  },
);

it('창은 덮개와 같은 폭 변수로 오른쪽 끝에 붙고 본문을 스크롤 영역에 담는다', async () => {
  render(
    <Dialog open onClose={() => {}} title="오른쪽 카드" actions={null}>
      <p>본문</p>
    </Dialog>,
  );

  const dialog = await screen.findByRole('dialog', { name: '오른쪽 카드' });
  const backdrop = document.querySelector('.bg-scrim-card');

  expect(dialog).toHaveClass('right-0', 'w-(--card-width)', 'backdrop-blur-glass');
  expect(backdrop).toHaveClass('left-68', 'right-(--card-width)');
  // 사이드바(272)와 가장 넓은 창 최소 폭(468) 사이에 자리가 없는 좁은 화면에서는 창 왼쪽 전체를 덮는다.
  expect(backdrop).toHaveClass('max-[740px]:left-0');
  // 내용 상자 → Viewport → 바깥 틀. 바깥 틀은 창 여백(p-6)을 넘어 창 폭 전체를 써서 막대가 여백 안에 온다.
  const content = screen.getByText('본문').parentElement;
  expect(content).toHaveClass('px-6');
  expect(content?.parentElement?.parentElement).toHaveClass('-mx-6');
});
