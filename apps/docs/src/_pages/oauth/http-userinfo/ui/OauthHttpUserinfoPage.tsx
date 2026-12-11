import { DocsPage } from '@/widgets/docs-page';

import { OAUTH_HTTP_USERINFO_EXAMPLES } from '../config/oauthHttpUserinfoExamples';

// 문서 'OAuth > HTTP > 사용자 데이터 조회' 화면이다 (v1 oauth/http/userinfo/page.mdx).
export const OauthHttpUserinfoPage = () => (
  <DocsPage
    path="/oauth/http/userinfo"
    aside={{ type: 'examples', examples: OAUTH_HTTP_USERINFO_EXAMPLES }}
  />
);
