import { DocsPage } from '@/widgets/docs-page';

import { OAUTH_HTTP_CLIENT_CREDENTIALS_EXAMPLES } from '../config/oauthHttpClientCredentialsExamples';
import OauthHttpClientCredentialsContent from './OauthHttpClientCredentialsContent.mdx';

// 문서 'OAuth > HTTP > Client Credentials' 화면이다 (v1 oauth/http/client-credentials/page.mdx).
export const OauthHttpClientCredentialsPage = () => (
  <DocsPage
    title="Client Credentials"
    aside={{ type: 'examples', examples: OAUTH_HTTP_CLIENT_CREDENTIALS_EXAMPLES }}
  >
    <OauthHttpClientCredentialsContent />
  </DocsPage>
);
