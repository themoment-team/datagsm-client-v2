import { DocsPage } from '@/widgets/docs-page';

import { OAUTH_HTTP_TOKEN_REFRESH_EXAMPLES } from '../config/oauthHttpTokenRefreshExamples';
import OauthHttpTokenRefreshContent from './OauthHttpTokenRefreshContent.mdx';

// 문서 'OAuth > HTTP > 토큰 갱신' 화면이다 (v1 oauth/http/token-refresh/page.mdx).
export const OauthHttpTokenRefreshPage = () => (
  <DocsPage
    title="토큰 갱신"
    aside={{ type: 'examples', examples: OAUTH_HTTP_TOKEN_REFRESH_EXAMPLES }}
  >
    <OauthHttpTokenRefreshContent />
  </DocsPage>
);
