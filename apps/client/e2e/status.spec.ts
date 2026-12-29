import { expect, test } from '@playwright/test';

import { signIn } from './signIn';

test('상태 이력 API가 응답하지 않아도 직접 잰 서버 상태를 보여 준다', async ({
  page,
  context,
  baseURL,
}) => {
  await signIn(context, baseURL);
  // CI에는 백엔드가 없다. 연결 방식에 따라 결과가 달라지지 않게 이력 요청은 여기서 끊는다.
  await page.route('**/backend/**', (route) => route.abort());

  await page.goto('/status');

  // 상태 서버를 띄우지 않으므로 모든 서버가 장애로 나온다.
  await expect(page.getByText('모든 서비스 장애')).toBeVisible();
  for (const name of ['Web', 'OpenAPI', 'OAuth Authorization', 'OAuth Resource']) {
    await expect(page.getByRole('heading', { level: 2, name, exact: true })).toBeVisible();
  }
  await expect(page.getByText('상태 기록을 불러오지 못했습니다.', { exact: false })).toBeVisible();
});
