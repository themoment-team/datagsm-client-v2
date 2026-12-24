import { expect, type Page, test } from '@playwright/test';

// 페이지는 화면 높이로 고정되고 칸 본문만 스크롤된다. 브라우저는 이 위치를 복원하지 않으므로
// core ScrollArea(restoreScroll)가 뒤로/앞으로 가기 때 되돌린다(#52).
// 문서 화면의 칸 본문은 문서 목록 · 본문 · 오른쪽 칸(예시) 순서다.
const getPanelScrolls = (page: Page) =>
  page
    .locator('[data-scroll-restore]')
    .evaluateAll((viewports) => viewports.map((viewport) => viewport.scrollTop));

test('긴 문서를 읽다가 다른 문서로 간 뒤 뒤로 가면 칸마다 읽던 위치가 보이고, 새 문서는 맨 위에서 시작한다', async ({
  page,
}) => {
  await page.goto('/oauth/http');
  // 옮겨 갈 문서 링크를 미리 찾아 둔다. 본문을 내린 뒤에 문서 목록을 건드려도 본문 위치는 그대로다.
  await page.getByRole('searchbox', { name: '문서 검색' }).fill('PKCE');
  // 휠은 부드럽게 이어서 움직여 끝난 위치를 알기 어려우므로 위치를 바로 정한다. 이때도 scroll 이벤트가 난다.
  await page.locator('[data-scroll-restore]').evaluateAll((viewports) => {
    viewports[1]!.scrollTop = 1200;
    viewports[2]!.scrollTop = 300;
  });
  await expect.poll(() => getPanelScrolls(page)).toEqual([0, 1200, 300]);

  await page
    .getByRole('navigation', { name: '문서 목록' })
    .getByRole('link', { name: 'PKCE 가이드' })
    .click();
  await expect(page.getByRole('heading', { level: 1, name: 'PKCE 가이드' })).toBeVisible();
  expect(await getPanelScrolls(page)).toEqual([0, 0, 0]);

  await page.goBack();
  await expect(page).toHaveURL('/oauth/http');
  await expect.poll(() => getPanelScrolls(page)).toEqual([0, 1200, 300]);

  await page.goForward();
  await expect(page).toHaveURL('/oauth/pkce');
  await expect.poll(() => getPanelScrolls(page)).toEqual([0, 0, 0]);
});
