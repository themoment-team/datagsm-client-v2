import { DocsPage } from '@/widgets/docs-page';

import { OAUTH_HTTP_USERINFO_EXAMPLES } from '../config/oauthHttpUserinfoExamples';
import OauthHttpUserinfoContent from './OauthHttpUserinfoContent.mdx';

// 문서 'OAuth > HTTP > 사용자 데이터 조회' 화면이다 (v1 oauth/http/userinfo/page.mdx).
export const OauthHttpUserinfoPage = () => (
  <DocsPage
    title="사용자 데이터 조회"
    aside={{ type: 'examples', examples: OAUTH_HTTP_USERINFO_EXAMPLES }}
  >
    <OauthHttpUserinfoContent />
  </DocsPage>
);
