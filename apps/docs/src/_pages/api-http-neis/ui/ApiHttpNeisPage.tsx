import { DocsPage } from '@/widgets/docs-page';

import { NEIS_ASIDE } from '../config/neisAside';
import ApiHttpNeisContent from './ApiHttpNeisContent.mdx';

// 문서 'OpenAPI > HTTP > NEIS 데이터' 화면이다 (Figma "Pane/NEIS 데이터 OpenAPI" 1089:127781, "Pane/다음 단계" 1089:127841).
export const ApiHttpNeisPage = () => (
  <DocsPage title="NEIS 데이터 OpenAPI" aside={NEIS_ASIDE}>
    <ApiHttpNeisContent />
  </DocsPage>
);
