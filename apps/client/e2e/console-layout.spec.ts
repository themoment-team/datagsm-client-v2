import { expect, type Page, test } from '@playwright/test';

import { signIn } from './signIn';

// 콘솔 칸(PanelLayout)은 1440 화면(2880×1800, 200% 배율)까지 가로로 잘리지 않는다.
// 백엔드가 없어 목록과 상세는 비어 있거나 실패 상태지만, 칸 폭은 내용과 상관없이 정해진다.
const CONSOLE_LAYOUTS = [
  { name: '2칸', path: '/clients', heading: 'OAuth 클라이언트', panels: 2 },
  { name: '2칸', path: '/ai-harness', heading: 'AI 하네스', panels: 2 },
  {
    name: '3칸',
    path: '/ai-harness/repositories/themoment-team/datagsm-client-v2',
    heading: 'AI 하네스',
    panels: 3,
  },
];

// 셸 본문이 가로로 넘친 폭과 칸들의 오른쪽 끝이다.
const measureLayout = (page: Page) =>
  page.locator('.h-dvh.grid').evaluate((layout) => {
    let viewport = layout.parentElement!;
    while (!['auto', 'scroll'].includes(getComputedStyle(viewport).overflowX)) {
      viewport = viewport.parentElement!;
    }
    return {
      overflow: viewport.scrollWidth - viewport.clientWidth,
      panelRights: [...layout.children].map((panel) =>
        Math.round(panel.getBoundingClientRect().right),
      ),
    };
  });

test.beforeEach(async ({ context, baseURL }) => {
  await signIn(context, baseURL);
});

for (const { name, path, heading, panels } of CONSOLE_LAYOUTS) {
  test(`1440 화면에서 ${path}(${name})는 가로로 넘치지 않고 오른쪽 칸이 모두 보인다`, async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto(path);
    await expect(page.getByRole('heading', { level: 1, name: heading })).toBeVisible();

    const { overflow, panelRights } = await measureLayout(page);
    expect(overflow).toBe(0);
    expect(panelRights).toHaveLength(panels);
    expect(panelRights.at(-1)).toBe(1440);
  });
}

test('1440보다 좁으면 칸이 더 줄지 않고 본문만 가로로 스크롤된다', async ({ page }) => {
  await page.setViewportSize({ width: 1400, height: 900 });
  await page.goto('/ai-harness');
  await expect(page.getByRole('heading', { level: 1, name: 'AI 하네스' })).toBeVisible();

  expect((await measureLayout(page)).overflow).toBe(40);
  expect(
    await page.evaluate(() => document.scrollingElement!.scrollWidth - window.innerWidth),
  ).toBe(0);
});
