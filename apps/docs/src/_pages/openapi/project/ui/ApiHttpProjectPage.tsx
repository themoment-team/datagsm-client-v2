import { DocsPage } from '@/widgets/docs-page';

import { PROJECT_EXAMPLES } from '../config/projectExamples';

// 문서 'OpenAPI > HTTP > 프로젝트 데이터' 화면이다 (Figma "Pane/프로젝트 데이터 OpenAPI" 1089:127528, "Pane/예시" 1089:127609).
export const ApiHttpProjectPage = () => (
  <DocsPage path="/api/http/project" aside={{ type: 'examples', examples: PROJECT_EXAMPLES }} />
);
