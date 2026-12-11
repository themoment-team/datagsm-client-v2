import { DocsPage } from '@/widgets/docs-page';

import { TIMETABLES_EXAMPLES } from '../config/timetablesExamples';

// 문서 'OpenAPI > HTTP > NEIS 데이터 > 시간표' 화면이다 (Figma "Pane/시간표 데이터 API" 1089:128476, "Pane/예시" 1089:128564).
export const ApiHttpNeisTimetablesPage = () => (
  <DocsPage
    path="/api/http/neis/timetables"
    aside={{ type: 'examples', examples: TIMETABLES_EXAMPLES }}
  />
);
