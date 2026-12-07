import { DocsPage } from '@/widgets/docs-page';

import { OAUTH_HTTP_EXAMPLES } from '../config/oauthHttpExamples';
import OauthHttpContent from './OauthHttpContent.mdx';

// 문서 'OAuth > HTTP' 화면이다 (Figma "Pane/OAuth HTTP API" 1089:129517, "Pane/예시" 1089:129561).
export const OauthHttpPage = () => (
  <DocsPage title="OAuth HTTP API" aside={{ type: 'examples', examples: OAUTH_HTTP_EXAMPLES }}>
    <OauthHttpContent />
  </DocsPage>
);
