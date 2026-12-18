import type { DocsAside } from '@/widgets/docs-page';

// Figma "Pane/바로 가기"(887:3683)의 링크다. 경로는 DOCS_NAV의 같은 이름 문서를 따른다.
export const HOME_ASIDE: DocsAside = {
  type: 'links',
  title: '바로 가기',
  links: [
    { label: 'API 키 발급', href: '/api-key' },
    { label: 'HTTP API 개요', href: '/api/http' },
    { label: '학생 데이터 OpenAPI', href: '/api/http/student' },
    { label: 'PKCE 가이드', href: '/oauth/pkce' },
  ],
};
