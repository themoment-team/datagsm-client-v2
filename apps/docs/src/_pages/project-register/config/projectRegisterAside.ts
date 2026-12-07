import type { DocsAside } from '@/widgets/docs-page';

// Figma "Pane/관련 문서"(1089:130558)의 링크다. 이동할 곳은 문서 목록(DOCS_NAV)의
// 'OpenAPI > HTTP API > 프로젝트 데이터'와 '프로젝트 > AI 하네스'다.
export const PROJECT_REGISTER_ASIDE: DocsAside = {
  type: 'links',
  title: '관련 문서',
  links: [
    { label: '프로젝트 데이터 OpenAPI', href: '/api/http/project' },
    { label: 'AI 하네스', href: '/project/ai-harness' },
  ],
};
