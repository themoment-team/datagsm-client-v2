import { DocsPage } from '@/widgets/docs-page';

import { OAUTH_HTTP_TOKEN_REFRESH_EXAMPLES } from '../config/oauthHttpTokenRefreshExamples';

// 문서 'OAuth > HTTP > 토큰 갱신' 화면이다 (v1 oauth/http/token-refresh/page.mdx).
export const OauthHttpTokenRefreshPage = () => (
  <DocsPage
    path="/oauth/http/token-refresh"
    aside={{ type: 'examples', examples: OAUTH_HTTP_TOKEN_REFRESH_EXAMPLES }}
  />
);
