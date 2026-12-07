import { DocsPage } from '@/widgets/docs-page';

import { CLUB_EXAMPLES } from '../config/clubExamples';
import ApiHttpClubContent from './ApiHttpClubContent.mdx';

// 문서 'OpenAPI > HTTP > 동아리 데이터' 화면이다 (Figma "Pane/동아리 데이터 OpenAPI" 1089:127282, "Pane/예시" 1089:127363).
export const ApiHttpClubPage = () => (
  <DocsPage title="동아리 데이터 OpenAPI" aside={{ type: 'examples', examples: CLUB_EXAMPLES }}>
    <ApiHttpClubContent />
  </DocsPage>
);
