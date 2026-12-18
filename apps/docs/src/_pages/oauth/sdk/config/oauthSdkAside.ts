import type { DocsAside } from '@/widgets/docs-page';

// Figma "Pane/관련 문서"(1089:129973)의 링크다. 이동할 곳은 문서 목록(DOCS_NAV)의 'OAuth > SDK' 아래 문서다.
// Figma에 없는 Go SDK는 문서 목록 순서대로 Java / Kotlin 다음에 더했다.
export const OAUTH_SDK_ASIDE: DocsAside = {
  type: 'links',
  title: '관련 문서',
  links: [
    { label: 'React SDK', href: '/oauth/sdk/react' },
    { label: 'Java / Kotlin SDK', href: '/oauth/sdk/java' },
    { label: 'Go SDK', href: '/oauth/sdk/go' },
    { label: 'SDK 버저닝 컨벤션', href: '/oauth/sdk/versioning' },
  ],
};
