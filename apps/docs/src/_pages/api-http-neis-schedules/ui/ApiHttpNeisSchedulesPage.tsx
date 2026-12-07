import { DocsPage } from '@/widgets/docs-page';

import { SCHEDULES_EXAMPLES } from '../config/schedulesExamples';
import ApiHttpNeisSchedulesContent from './ApiHttpNeisSchedulesContent.mdx';

// 문서 'OpenAPI > HTTP > NEIS 데이터 > 학사일정' 화면이다 (Figma "Pane/학사일정 데이터 API" 1089:128232, "Pane/예시" 1089:128304).
export const ApiHttpNeisSchedulesPage = () => (
  <DocsPage title="학사일정 데이터 API" aside={{ type: 'examples', examples: SCHEDULES_EXAMPLES }}>
    <ApiHttpNeisSchedulesContent />
  </DocsPage>
);
