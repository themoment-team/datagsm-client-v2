import type { DocsAside } from '@/widgets/docs-page';

// Figma "Pane/관련 문서"(887:3862)의 링크 자리다. Figma에는 이동할 곳이 없어 문서 목록(DOCS_NAV) 경로에서 골랐다.
// Figma의 '권한 범위'·'API 키 만료와 연장'은 이 문서 본문(권한 범위, 유효기간과 갱신 절)에 들어 있다.
// 'OAuth > 권한 범위'는 로그인(OAuth) 권한 범위라 API 키와 다르므로 링크하지 않고, API 키를 쓰는 OpenAPI 문서로 보낸다.
export const API_KEY_ASIDE: DocsAside = {
  type: 'links',
  title: '관련 문서',
  links: [
    { label: 'OpenAPI 개요', href: '/api' },
    { label: 'HTTP API 개요', href: '/api/http' },
    { label: 'OpenAPI SDK', href: '/api/sdk' },
  ],
};
