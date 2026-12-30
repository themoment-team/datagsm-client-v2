import { expect, type Page, test } from '@playwright/test';

import { signIn } from './signIn';

// 콘솔 칸(PanelLayout)은 1280 화면(15.6인치 FHD, 150% 배율)까지 가로로 잘리지 않는다.
// 1440보다 좁으면 관련 문서 칸(첫 칸)이 72로 접힌 채로 시작한다.
// 백엔드가 없어 목록과 상세는 비어 있거나 실패 상태지만, 칸 폭은 내용과 상관없이 정해진다.
const TRIPLE_PATH = '/ai-harness/repositories/themoment-team/datagsm-client-v2';
const CONSOLE_LAYOUTS = [
  { path: '/clients', heading: 'OAuth 클라이언트', columns: { 1280: [72, 936], 1440: [584, 584] } },
  { path: '/ai-harness', heading: 'AI 하네스', columns: { 1280: [72, 936], 1440: [584, 584] } },
  {
    path: TRIPLE_PATH,
    heading: 'AI 하네스',
    columns: { 1280: [72, 468, 468], 1440: [386, 386, 397] },
  },
];

// 셸 본문이 가로로 넘친 폭과 칸 폭이다.
const measureLayout = (page: Page) =>
  page.locator('[data-panel-layout]').evaluate((layout) => {
    let viewport = layout.parentElement!;
    while (!['auto', 'scroll'].includes(getComputedStyle(viewport).overflowX)) {
      viewport = viewport.parentElement!;
    }
    return {
      overflow: viewport.scrollWidth - viewport.clientWidth,
      columns: [...layout.children].map((panel) => Math.round(panel.getBoundingClientRect().width)),
    };
  });

test.use({ contextOptions: { reducedMotion: 'reduce' } });

test.beforeEach(async ({ context, baseURL }) => {
  await signIn(context, baseURL);
});

for (const { path, heading, columns } of CONSOLE_LAYOUTS) {
  for (const width of [1280, 1440] as const) {
    test(`${width} 화면에서 ${path}는 가로로 넘치지 않고 칸이 모두 보인다`, async ({ page }) => {
      await page.setViewportSize({ width, height: 720 });
      await page.goto(path);
      await expect(page.getByRole('heading', { level: 1, name: heading })).toBeVisible();
      await expect(
        page.getByRole('button', { name: width < 1440 ? '관련 문서 펼치기' : '관련 문서 접기' }),
      ).toBeVisible();

      expect(await measureLayout(page)).toEqual({ overflow: 0, columns: columns[width] });
    });
  }
}

test('좁은 화면에서 3칸을 펼치면 칸을 더 줄이지 않고 본문만 가로로 스크롤된다', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 720 });
  await page.goto(TRIPLE_PATH);
  await page.getByRole('button', { name: '관련 문서 펼치기' }).click();
  await expect(page.getByRole('button', { name: '관련 문서 접기' })).toBeVisible();

  expect(await measureLayout(page)).toEqual({ overflow: 160, columns: [386, 386, 397] });
  expect(
    await page.evaluate(() => document.scrollingElement!.scrollWidth - window.innerWidth),
  ).toBe(0);
});

test('창 폭이 1440을 넘나들어 문서 칸이 저절로 접히고 펼쳐져도 칸 안의 포커스와 검색어가 남는다', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 720 });
  await page.goto('/clients');
  await page.getByRole('searchbox', { name: '문서 검색' }).fill('토큰');

  await page.setViewportSize({ width: 1280, height: 720 });
  await expect(page.getByRole('button', { name: '관련 문서 펼치기' })).toBeFocused();

  await page.setViewportSize({ width: 1440, height: 720 });
  await expect(page.getByRole('button', { name: '관련 문서 접기' })).toBeFocused();
  await expect(page.getByRole('searchbox', { name: '문서 검색' })).toHaveValue('토큰');
});

test.describe('접기·펼치기 애니메이션', () => {
  test.use({ contextOptions: { reducedMotion: 'no-preference' } });

  // 버튼을 누른 뒤 전환을 멈추고 시점마다 칸 폭을 잰다. 실제 시간에 기대지 않아 느린 CI에서도 결과가 같다.
  const measureTransition = (page: Page, name: string) =>
    page.getByRole('button', { name }).evaluate(async (button: HTMLElement) => {
      const layout = document.querySelector('[data-panel-layout]')!;
      const before = layout.getAttribute('data-panel-layout');
      button.click();
      while (layout.getAttribute('data-panel-layout') === before) {
        await new Promise(requestAnimationFrame);
      }
      const transitions = layout.getAnimations();
      transitions.forEach((transition) => transition.pause());
      const frames = [0, 100, 200, 299].map((time) => {
        transitions.forEach((transition) => (transition.currentTime = time));
        return [...layout.children].map((panel) => Math.round(panel.getBoundingClientRect().width));
      });
      transitions.forEach((transition) => transition.finish());
      return frames;
    });

  test('좁은 화면에서 3칸을 접고 펼쳐도 칸 폭이 튀지 않고 한 방향으로 바뀐다', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 720 });
    await page.goto(TRIPLE_PATH);
    await expect(page.getByRole('button', { name: '관련 문서 펼치기' })).toBeVisible();

    const expanding = await measureTransition(page, '관련 문서 펼치기');
    expect(expanding[0]).toEqual([72, 468, 468]);
    expect(expanding.map(([, list]) => list)).toEqual(
      expanding.map(([, list]) => list).sort((a, b) => b - a),
    );

    const collapsing = await measureTransition(page, '관련 문서 접기');
    expect(collapsing[0]).toEqual([386, 386, 397]);
    expect(collapsing.map(([docs]) => docs)).toEqual(
      collapsing.map(([docs]) => docs).sort((a, b) => b - a),
    );
  });
});

test.describe('하이드레이션 전', () => {
  test.use({ javaScriptEnabled: false });

  // /clients는 칸 폭을 인라인 style로 넘기는 RelatedDocsLayout, AI 하네스는 PanelLayout을 직접 쓰는 화면이다.
  for (const { path, columns } of CONSOLE_LAYOUTS) {
    test(`좁은 화면에서 ${path}는 서버 HTML부터 관련 문서 칸이 접혀 보인다`, async ({ page }) => {
      await page.setViewportSize({ width: 1280, height: 720 });
      await page.goto(path);

      expect(await measureLayout(page)).toEqual({ overflow: 0, columns: columns[1280] });
      await expect(page.getByRole('searchbox', { name: '문서 검색' })).toBeHidden();
      await expect(page.getByRole('separator', { name: '관련 문서 폭' })).toBeHidden();
    });
  }
});
