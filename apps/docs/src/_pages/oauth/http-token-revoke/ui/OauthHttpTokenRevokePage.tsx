import { DocsPage } from '@/widgets/docs-page';

import { OAUTH_HTTP_TOKEN_REVOKE_EXAMPLES } from '../config/oauthHttpTokenRevokeExamples';

// 문서 'OAuth > HTTP > 토큰 폐기' 화면이다. v1에는 없는 문서다.
export const OauthHttpTokenRevokePage = () => (
  <DocsPage
    path="/oauth/http/token-revoke"
    aside={{ type: 'examples', examples: OAUTH_HTTP_TOKEN_REVOKE_EXAMPLES }}
  />
);
