import type { DocsAside } from '@/widgets/docs-page';

// Figma "Pane/다음 단계"(1089:127841)의 링크다. 이동할 곳은 문서 목록(DOCS_NAV)의 'NEIS 데이터' 아래 문서다.
export const NEIS_ASIDE: DocsAside = {
  type: 'links',
  title: '다음 단계',
  links: [
    { label: '급식 데이터 API', href: '/api/http/neis/meals' },
    { label: '학사일정 데이터 API', href: '/api/http/neis/schedules' },
    { label: '시간표 데이터 API', href: '/api/http/neis/timetables' },
  ],
};
