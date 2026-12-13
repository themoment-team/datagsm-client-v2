import type { SidebarItem } from '../model/sidebarItem';

// 경로가 같거나 그 하위일 때 선택된다. '/clients-old'처럼 이름만 이어지는 경로는 선택되지 않는다.
export const isSidebarItemActive = (item: SidebarItem, pathname: string) =>
  pathname === item.path || pathname.startsWith(`${item.path}/`);
