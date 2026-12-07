import { DocsPage } from '@/widgets/docs-page';

import { MEALS_EXAMPLES } from '../config/mealsExamples';
import ApiHttpNeisMealsContent from './ApiHttpNeisMealsContent.mdx';

// 문서 'OpenAPI > HTTP > NEIS 데이터 > 급식' 화면이다 (Figma "Pane/급식 데이터 API" 1089:127988, "Pane/예시" 1089:128060).
export const ApiHttpNeisMealsPage = () => (
  <DocsPage title="급식 데이터 API" aside={{ type: 'examples', examples: MEALS_EXAMPLES }}>
    <ApiHttpNeisMealsContent />
  </DocsPage>
);
