import { DocsPage } from '@/widgets/docs-page';

import { PROJECT_EXAMPLES } from '../config/projectExamples';
import ApiHttpProjectContent from './ApiHttpProjectContent.mdx';

// 문서 'OpenAPI > HTTP > 프로젝트 데이터' 화면이다 (Figma "Pane/프로젝트 데이터 OpenAPI" 1089:127528, "Pane/예시" 1089:127609).
export const ApiHttpProjectPage = () => (
  <DocsPage
    title="프로젝트 데이터 OpenAPI"
    aside={{ type: 'examples', examples: PROJECT_EXAMPLES }}
  >
    <ApiHttpProjectContent />
  </DocsPage>
);
