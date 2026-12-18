import type { DocsAside } from '@/widgets/docs-page';

// Figma에 화면이 없어 OAuth SDK 문서의 '관련 문서' 칸을 따랐다. 버전별 마이그레이션 절이 있는 문서로 이동한다.
export const OAUTH_SDK_VERSIONING_ASIDE: DocsAside = {
  type: 'links',
  title: '관련 문서',
  links: [
    { label: 'OAuth SDK', href: '/oauth/sdk' },
    { label: 'React SDK', href: '/oauth/sdk/react' },
    { label: 'Java / Kotlin SDK', href: '/oauth/sdk/java' },
    { label: '변경 사항 및 마이그레이션', href: '/migration' },
  ],
};
