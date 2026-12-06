// 문서 목록의 한 줄이다. 페이지로 가는 링크이거나, 아래 줄을 접고 펼치는 묶음이다.
// 묶음은 자기 페이지가 없다. 묶음의 첫 페이지는 '개요' 링크로 children 맨 앞에 둔다(Figma "시작하기 > 개요").
export interface DocsNavLink {
  label: string;
  // 문서 앱 안의 경로다. /로 시작한다.
  href: string;
}

export interface DocsNavGroup {
  label: string;
  children: DocsNavItem[];
}

export type DocsNavItem = DocsNavLink | DocsNavGroup;
