import type { DocsAside } from '@/widgets/docs-page';

// v1 문서 "event/page.mdx"의 '다음 단계' 목록이다. 이동할 곳은 문서 목록(DOCS_NAV)의 '이벤트' 아래 문서다.
export const EVENT_OVERVIEW_ASIDE: DocsAside = {
  type: 'links',
  title: '다음 단계',
  links: [
    { label: '이벤트 페이로드 명세', href: '/event/payloads' },
    { label: '서명 검증 가이드', href: '/event/signature' },
    { label: 'Go SDK', href: '/event/sdk/go' },
  ],
};
