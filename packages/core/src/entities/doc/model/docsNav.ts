// 문서 목록의 한 줄이다. 페이지로 가는 링크이거나, 아래 줄을 접고 펼치는 묶음이다.
// 맨 위 묶음(시작하기·OpenAPI…)은 자기 페이지가 없고, 첫 페이지를 '개요' 링크로 children 맨 앞에 둔다(Figma "시작하기 > 개요").
// 그 아래 묶음(HTTP·NEIS 데이터 등)은 href로 자기 페이지를 가진다(Figma "문서 / HTTP API 개요"는 HTTP 줄이 선택된다).
export interface DocsNavLink {
  label: string;
  // 문서 앱 안의 경로다. /로 시작한다.
  href: string;
}

export interface DocsNavGroup {
  label: string;
  // 묶음 자신의 페이지. 있으면 이름을 누르면 이 페이지로 간다.
  href?: string;
  children: DocsNavItem[];
}

export type DocsNavItem = DocsNavLink | DocsNavGroup;
