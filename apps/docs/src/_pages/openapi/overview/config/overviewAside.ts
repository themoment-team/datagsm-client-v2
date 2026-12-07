import type { DocsAside } from '@/widgets/docs-page';

// Figma에 이 화면이 없어 v1 'OpenAPI' 문서 끝의 안내(API 키 발급, HTTP, SDK, 마이그레이션)를 링크로 옮겼다.
export const OVERVIEW_ASIDE: DocsAside = {
  type: 'links',
  title: '다음 단계',
  links: [
    { label: 'API 키 발급', href: '/api-key' },
    { label: 'HTTP API 개요', href: '/api/http' },
    { label: 'OpenAPI SDK', href: '/api/sdk' },
    { label: '변경 사항 및 마이그레이션', href: '/migration' },
  ],
};
