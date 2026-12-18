import type { DocsAside } from '@/widgets/docs-page';

// Figma "Pane/관련 문서"(1089:128787)의 링크다. 이동할 곳은 문서 목록(DOCS_NAV)의 'OpenAPI > SDK' 아래 문서다.
export const SDK_ASIDE: DocsAside = {
  type: 'links',
  title: '관련 문서',
  links: [
    { label: 'Java / Kotlin SDK', href: '/api/sdk/java' },
    { label: 'Python SDK', href: '/api/sdk/python' },
    { label: 'JavaScript / TypeScript SDK', href: '/api/sdk/javascript' },
    { label: '.NET SDK', href: '/api/sdk/dotnet' },
    { label: 'Go SDK', href: '/api/sdk/go' },
    { label: 'SDK 버저닝 컨벤션', href: '/api/sdk/versioning' },
  ],
};
