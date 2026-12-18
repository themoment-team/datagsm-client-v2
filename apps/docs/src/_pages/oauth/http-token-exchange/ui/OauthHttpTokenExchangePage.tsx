import { DocsPage } from '@/widgets/docs-page';

import { OAUTH_HTTP_TOKEN_EXCHANGE_EXAMPLES } from '../config/oauthHttpTokenExchangeExamples';

// 문서 'OAuth > HTTP > 토큰 교환' 화면이다 (v1 oauth/http/token-exchange/page.mdx).
export const OauthHttpTokenExchangePage = () => (
  <DocsPage
    path="/oauth/http/token-exchange"
    aside={{ type: 'examples', examples: OAUTH_HTTP_TOKEN_EXCHANGE_EXAMPLES }}
  />
);
