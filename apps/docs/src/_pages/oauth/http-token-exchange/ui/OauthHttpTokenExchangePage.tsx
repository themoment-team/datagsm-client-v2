import { DocsPage } from '@/widgets/docs-page';

import { OAUTH_HTTP_TOKEN_EXCHANGE_EXAMPLES } from '../config/oauthHttpTokenExchangeExamples';
import OauthHttpTokenExchangeContent from './OauthHttpTokenExchangeContent.mdx';

// 문서 'OAuth > HTTP > 토큰 교환' 화면이다 (v1 oauth/http/token-exchange/page.mdx).
export const OauthHttpTokenExchangePage = () => (
  <DocsPage
    title="토큰 교환"
    aside={{ type: 'examples', examples: OAUTH_HTTP_TOKEN_EXCHANGE_EXAMPLES }}
  >
    <OauthHttpTokenExchangeContent />
  </DocsPage>
);
