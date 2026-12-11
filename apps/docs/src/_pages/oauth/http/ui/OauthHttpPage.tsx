import { DocsPage } from '@/widgets/docs-page';

import { OAUTH_HTTP_EXAMPLES } from '../config/oauthHttpExamples';

// 문서 'OAuth > HTTP' 화면이다 (Figma "Pane/OAuth HTTP API" 1089:129517, "Pane/예시" 1089:129561).
export const OauthHttpPage = () => (
  <DocsPage path="/oauth/http" aside={{ type: 'examples', examples: OAUTH_HTTP_EXAMPLES }} />
);
