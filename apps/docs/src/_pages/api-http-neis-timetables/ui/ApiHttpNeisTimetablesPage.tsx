import { DocsPage } from '@/widgets/docs-page';

import { TIMETABLES_EXAMPLES } from '../config/timetablesExamples';
import ApiHttpNeisTimetablesContent from './ApiHttpNeisTimetablesContent.mdx';

// 문서 'OpenAPI > HTTP > NEIS 데이터 > 시간표' 화면이다 (Figma "Pane/시간표 데이터 API" 1089:128476, "Pane/예시" 1089:128564).
export const ApiHttpNeisTimetablesPage = () => (
  <DocsPage title="시간표 데이터 API" aside={{ type: 'examples', examples: TIMETABLES_EXAMPLES }}>
    <ApiHttpNeisTimetablesContent />
  </DocsPage>
);
