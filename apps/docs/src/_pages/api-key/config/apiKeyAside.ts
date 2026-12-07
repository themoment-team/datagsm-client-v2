import type { DocsAside } from '@/widgets/docs-page';

// Figma "Pane/관련 문서"(887:3862)의 링크다. Figma에는 이동할 곳이 없어 문서 목록(DOCS_NAV) 경로에서 골랐다.
// - 권한 범위: 같은 이름의 'OAuth > 권한 범위'.
// - API 키 만료와 연장: 따로 된 문서가 없다. v1에서 이 내용('API 키 유효기간과 갱신')이 있던 OpenAPI 개요로 보낸다.
// - HTTP API 개요: 'OpenAPI > HTTP > 개요'.
export const API_KEY_ASIDE: DocsAside = {
  type: 'links',
  title: '관련 문서',
  links: [
    { label: '권한 범위', href: '/oauth/scopes' },
    { label: 'API 키 만료와 연장', href: '/api' },
    { label: 'HTTP API 개요', href: '/api/http' },
  ],
};
