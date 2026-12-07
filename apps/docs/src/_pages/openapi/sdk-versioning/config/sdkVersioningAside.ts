import type { DocsAside } from '@/widgets/docs-page';

// v1 'SDK 버저닝 컨벤션' 문서 끝의 안내(언어별 SDK 마이그레이션 절, 서버 변경 사항)를 링크로 옮겼다.
export const SDK_VERSIONING_ASIDE: DocsAside = {
  type: 'links',
  title: '관련 문서',
  links: [
    { label: 'Java / Kotlin SDK', href: '/api/sdk/java' },
    { label: 'Python SDK', href: '/api/sdk/python' },
    { label: 'JavaScript / TypeScript SDK', href: '/api/sdk/javascript' },
    { label: '변경 사항 및 마이그레이션', href: '/migration' },
  ],
};
