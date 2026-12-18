import type { DocsAside } from '@/widgets/docs-page';

// 개요 문서라 링크 칸을 둔다. Figma에 이 화면이 없어 v1 '시작하기' 절의 순서를 따랐다.
// 경로는 문서 목록(DOCS_NAV)의 'OAuth' 아래 문서다.
export const OAUTH_OVERVIEW_ASIDE: DocsAside = {
  type: 'links',
  title: '바로 가기',
  links: [
    { label: 'PKCE 가이드', href: '/oauth/pkce' },
    { label: '권한 범위', href: '/oauth/scopes' },
    { label: 'OIDC 가이드', href: '/oauth/oidc' },
    { label: 'OAuth HTTP API', href: '/oauth/http' },
    { label: 'OAuth SDK', href: '/oauth/sdk' },
    { label: 'OAuth Examples', href: '/oauth/examples' },
  ],
};
