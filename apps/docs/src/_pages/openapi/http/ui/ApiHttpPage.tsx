import { DocsPage } from '@/widgets/docs-page';

import { HTTP_EXAMPLES } from '../config/httpExamples';

// 문서 'OpenAPI > HTTP' 화면이다 (Figma "Pane/HTTP API 개요" 1089:126805, "Pane/예시" 1089:126877).
export const ApiHttpPage = () => (
  <DocsPage path="/api/http" aside={{ type: 'examples', examples: HTTP_EXAMPLES }} />
);
