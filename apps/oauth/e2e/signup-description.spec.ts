import { expect, test } from '@playwright/test';

test('선생님 소개는 두 줄까지 스크롤 없이 들어가고, 넘치면 디자인 스크롤바로 입력하는 줄을 따라간다', async ({
  page,
}) => {
  await page.goto('/signup/teacher');
  const description = page.getByRole('textbox', { name: '소개' });
  // 스크롤은 textarea가 아니라 이를 감싼 ScrollArea가 한다.
  const measure = () =>
    description.evaluate((element) => {
      const viewport = element.closest('[data-id$="-viewport"]');
      if (!viewport) throw new Error('ScrollArea가 없습니다');
      return {
        own: element.scrollHeight - element.clientHeight,
        area: viewport.scrollHeight - viewport.clientHeight,
        top: viewport.scrollTop,
      };
    });

  await description.fill('안녕하세요\nhello');
  expect(await measure()).toEqual({ own: 0, area: 0, top: 0 });

  await description.press('End');
  await page.keyboard.press('Enter');
  await page.keyboard.type('three');
  const { own, area, top } = await measure();
  expect(own).toBe(0);
  expect(area).toBeGreaterThan(0);
  expect(top).toBeGreaterThan(0);
});
