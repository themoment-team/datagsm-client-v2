import type { DocsNavGroup, DocsNavItem, DocsNavLink } from '../model/docsNav';

export const isDocsNavGroup = (item: DocsNavItem): item is DocsNavGroup => 'children' in item;

// 묶음을 구별하는 열쇠다. 같은 이름(HTTP, SDK)이 여러 곳에 있어 위 묶음 이름까지 이어 붙인다.
export const getDocsNavGroupKey = (parentKey: string, label: string) =>
  parentKey ? `${parentKey}/${label}` : label;

// 지금 페이지를 담은 묶음의 열쇠들이다. 처음 그릴 때와 페이지를 옮길 때 이 묶음들을 펼친다.
export const getActiveDocsNavGroupKeys = (
  items: DocsNavItem[],
  pathname: string,
  parentKey = '',
): string[] =>
  items.flatMap((item) => {
    if (!isDocsNavGroup(item)) return [];
    const key = getDocsNavGroupKey(parentKey, item.label);
    const childKeys = getActiveDocsNavGroupKeys(item.children, pathname, key);
    const hasActiveLink =
      item.href === pathname ||
      item.children.some((child) => !isDocsNavGroup(child) && child.href === pathname);
    return hasActiveLink || childKeys.length > 0 ? [key, ...childKeys] : [];
  });

// 이름에 검색어가 들어간 줄만 남긴다(대소문자 무시). 묶음 이름이 맞으면 그 묶음을 통째로 남기고,
// 아니면 맞는 아래 줄만 남긴다. 남은 줄이 없는 묶음은 지운다.
export const filterDocsNav = (items: DocsNavItem[], keyword: string): DocsNavItem[] => {
  const query = keyword.trim().toLowerCase();
  if (!query) return items;

  return items.flatMap((item) => {
    if (item.label.toLowerCase().includes(query)) return [item];
    if (!isDocsNavGroup(item)) return [];
    const children = filterDocsNav(item.children, query);
    return children.length > 0 ? [{ ...item, children }] : [];
  });
};

// 지금 페이지까지 이어지는 줄 이름들이다(바깥 묶음부터 페이지 이름까지). 목록에 없는 페이지면 빈 배열이다.
// 문서 화면 위의 이동 경로(문서 > 시작하기 > 개요)를 그릴 때 쓴다.
export const getDocsNavTrail = (items: DocsNavItem[], pathname: string): string[] => {
  for (const item of items) {
    if (!isDocsNavGroup(item)) {
      if (item.href === pathname) return [item.label];
      continue;
    }
    if (item.href === pathname) return [item.label];
    const trail = getDocsNavTrail(item.children, pathname);
    if (trail.length > 0) return [item.label, ...trail];
  }
  return [];
};

// 문서 목록을 위에서 아래로 읽은 순서의 페이지들이다. 묶음 자신의 페이지(href)는 그 아래 줄보다 앞에 온다.
const getDocsNavLinks = (items: DocsNavItem[]): DocsNavLink[] =>
  items.flatMap((item) => {
    if (!isDocsNavGroup(item)) return [item];
    const self = item.href ? [{ label: item.label, href: item.href }] : [];
    return [...self, ...getDocsNavLinks(item.children)];
  });

// 지금 페이지의 앞뒤 페이지다. 문서 목록 순서를 따르고 묶음 경계를 넘어 이어진다(시작하기 끝 → OpenAPI 개요).
// 첫 페이지면 prev가, 마지막 페이지면 next가 없고, 목록에 없는 페이지면 둘 다 없다.
export const getDocsNavNeighbors = (
  items: DocsNavItem[],
  pathname: string,
): { prev?: DocsNavLink; next?: DocsNavLink } => {
  const links = getDocsNavLinks(items);
  const index = links.findIndex((link) => link.href === pathname);
  if (index < 0) return {};
  return { prev: links[index - 1], next: links[index + 1] };
};
