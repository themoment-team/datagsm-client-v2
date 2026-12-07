import type { DocsAside } from '@/widgets/docs-page';

// Figma "Pane/예제 보기"(1089:129785)의 링크다. 이동할 곳은 문서 목록(DOCS_NAV)의 'OAuth > Examples' 아래 문서다.
export const OAUTH_EXAMPLES_ASIDE: DocsAside = {
  type: 'links',
  title: '예제 보기',
  links: [
    { label: 'React + Spring Boot (BFF)', href: '/oauth/examples/react-spring-boot' },
    { label: 'Next.js + Spring Boot', href: '/oauth/examples/nextjs-spring-boot' },
    { label: 'React + Spring Boot (Kotlin)', href: '/oauth/examples/react-spring-boot-kotlin' },
    { label: 'Vanilla JS + NestJS', href: '/oauth/examples/vanilla-nestjs' },
  ],
};
