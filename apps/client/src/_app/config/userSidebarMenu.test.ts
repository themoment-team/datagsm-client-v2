import { expect, it } from 'vitest';

import { CONSOLE_ROUTES } from '@/shared/routes';

import { USER_SIDEBAR_FOOTER_ITEMS, USER_SIDEBAR_ITEMS } from './userSidebarMenu';

// 콘솔 경로마다 사이드바 메뉴가 하나씩 있어야 한다. 메뉴가 없는 콘솔 경로는 사이드바로 갈 수 없다.
it('사이드바 메뉴는 콘솔 경로를 빠짐없이 한 번씩 연결한다', () => {
  const menuPaths = [...USER_SIDEBAR_ITEMS, ...USER_SIDEBAR_FOOTER_ITEMS].map((item) => item.path);

  expect(menuPaths.sort()).toEqual(Object.values(CONSOLE_ROUTES).sort());
});
