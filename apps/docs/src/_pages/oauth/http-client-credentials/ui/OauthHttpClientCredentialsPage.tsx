import { DocsPage } from '@/widgets/docs-page';

import { OAUTH_HTTP_CLIENT_CREDENTIALS_EXAMPLES } from '../config/oauthHttpClientCredentialsExamples';

// 문서 'OAuth > HTTP > Client Credentials' 화면이다 (v1 oauth/http/client-credentials/page.mdx).
export const OauthHttpClientCredentialsPage = () => (
  <DocsPage
    path="/oauth/http/client-credentials"
    aside={{ type: 'examples', examples: OAUTH_HTTP_CLIENT_CREDENTIALS_EXAMPLES }}
  />
);
