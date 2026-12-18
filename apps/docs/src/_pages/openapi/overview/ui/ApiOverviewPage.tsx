import { DocsPage } from '@/widgets/docs-page';

import { OVERVIEW_ASIDE } from '../config/overviewAside';

// 문서 'OpenAPI > 개요' 화면이다. Figma에 화면이 없어 v1 'OpenAPI' 문서(/api)를 옮겼다.
export const ApiOverviewPage = () => <DocsPage path="/api" aside={OVERVIEW_ASIDE} />;
