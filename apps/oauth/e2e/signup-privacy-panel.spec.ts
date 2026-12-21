import { expect, type Page, test } from '@playwright/test';

// 회원가입의 개인정보 처리방침 창(이슈 #75)이다. 화면을 그릴 때 백엔드를 부르지 않아 API 없이 확인한다.
// 두 창(528 × 2 + 24 + 여백 16 × 2)이 들어가는 1112px을 기준으로 나란히 두거나 창 자리를 바꾼다.

const form = (page: Page) =>
  page
    .locator('section')
    .filter({ has: page.getByRole('heading', { level: 1, name: '회원가입' }) });
const panel = (page: Page) => page.getByRole('region', { name: '개인정보 처리방침' });
const openButton = (page: Page) => page.getByRole('button', { name: '전문 보기' });

const box = async (page: Page, locator: ReturnType<Page['locator']>) => {
  const rect = await locator.boundingBox();
  if (!rect) throw new Error('요소가 화면에 없습니다');
  return rect;
};

const pageScrolls = (page: Page) =>
  page.evaluate(() => document.documentElement.scrollHeight > window.innerHeight);

test('1112px 이상에서는 처리방침 창이 폼 옆에 나란히 뜨고 폼은 위아래로 움직이지 않는다', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1112, height: 900 });
  await page.goto('/signup');
  const before = await box(page, form(page));

  await openButton(page).click();

  const formBox = await box(page, form(page));
  const panelBox = await box(page, panel(page));
  expect(panelBox.x).toBeGreaterThanOrEqual(formBox.x + formBox.width);
  expect(formBox.y).toBe(before.y);
  expect(await pageScrolls(page)).toBe(false);
});

test('1112px 미만에서는 처리방침 창이 폼 자리를 대신하고, 닫으면 폼이 같은 자리에 입력값과 함께 돌아온다', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1111, height: 900 });
  await page.goto('/signup');
  await page.getByLabel('비밀번호', { exact: true }).fill('password1');
  const before = await box(page, form(page));

  await openButton(page).click();

  await expect(form(page)).toBeHidden();
  const panelBox = await box(page, panel(page));
  expect(panelBox.x).toBe(before.x);
  expect(await pageScrolls(page)).toBe(false);

  await panel(page).getByRole('button', { name: '닫기' }).click();

  await expect(panel(page)).toHaveCount(0);
  expect(await box(page, form(page))).toEqual(before);
  await expect(page.getByLabel('비밀번호', { exact: true })).toHaveValue('password1');
});

for (const width of [1440, 1000]) {
  test(`${width}px: 키보드로 열면 창 제목으로, 닫거나 동의하면 전문 보기로 포커스가 돌아온다`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/signup');

    await openButton(page).focus();
    await page.keyboard.press('Enter');
    await expect(panel(page).getByRole('heading', { level: 2 })).toBeFocused();
    // 1112px 미만에서는 폼과 함께 숨겨지므로 숨은 요소까지 찾는다.
    await expect(
      page.getByRole('button', { name: '전문 보기', includeHidden: true }),
    ).toHaveAttribute('aria-expanded', 'true');

    await page.keyboard.press('Tab');
    await expect(panel(page).getByRole('button', { name: '닫기' })).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(openButton(page)).toBeFocused();
    await expect(openButton(page)).toHaveAttribute('aria-expanded', 'false');

    await page.keyboard.press('Enter');
    await panel(page).getByRole('button', { name: '동의합니다' }).click();
    await expect(openButton(page)).toBeFocused();
    await expect(
      page.getByRole('checkbox', { name: '개인정보 처리방침에 동의합니다' }),
    ).toBeChecked();
  });
}
