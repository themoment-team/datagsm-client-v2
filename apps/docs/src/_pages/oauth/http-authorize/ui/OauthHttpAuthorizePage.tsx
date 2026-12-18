import { DocsPage } from '@/widgets/docs-page';

import { OAUTH_HTTP_AUTHORIZE_EXAMPLES } from '../config/oauthHttpAuthorizeExamples';

// 문서 'OAuth > HTTP > 인증 흐름 시작' 화면이다 (v1 oauth/http/authorize/page.mdx).
export const OauthHttpAuthorizePage = () => (
  <DocsPage
    path="/oauth/http/authorize"
    aside={{ type: 'examples', examples: OAUTH_HTTP_AUTHORIZE_EXAMPLES }}
  />
);
