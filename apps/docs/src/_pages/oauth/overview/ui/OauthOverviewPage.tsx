import { DocsPage } from '@/widgets/docs-page';

import { OAUTH_OVERVIEW_ASIDE } from '../config/oauthOverviewAside';

// 문서 'OAuth > 개요' 화면이다. Figma에 화면이 없어 v1 문서(/oauth)를 문서 화면 틀에 옮겼다.
export const OauthOverviewPage = () => <DocsPage path="/oauth" aside={OAUTH_OVERVIEW_ASIDE} />;
