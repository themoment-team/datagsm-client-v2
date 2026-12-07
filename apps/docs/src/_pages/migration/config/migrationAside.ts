import type { DocsAside } from '@/widgets/docs-page';

// v1 migration 문서 본문이 가리키던 문서다. 경로는 문서 목록(DOCS_NAV)을 따른다.
export const MIGRATION_ASIDE: DocsAside = {
  type: 'links',
  title: '관련 문서',
  links: [
    { label: '권한 범위', href: '/oauth/scopes' },
    { label: 'OIDC 가이드', href: '/oauth/oidc' },
    { label: '인증 흐름 시작', href: '/oauth/http/authorize' },
    { label: 'OpenAPI SDK', href: '/api/sdk' },
    { label: 'OAuth SDK', href: '/oauth/sdk' },
    { label: '이벤트 개요', href: '/event' },
  ],
};
