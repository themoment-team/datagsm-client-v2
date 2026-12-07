import { DocsPage } from '@/widgets/docs-page';

import { OAUTH_EXAMPLES_ASIDE } from '../config/oauthExamplesAside';
import OauthExamplesContent from './OauthExamplesContent.mdx';

// 문서 'OAuth > Examples' 화면이다 (Figma "Pane/OAuth 구현 예제" 1089:129730, "Pane/예제 보기" 1089:129785).
export const OauthExamplesPage = () => (
  <DocsPage title="OAuth 구현 예제" aside={OAUTH_EXAMPLES_ASIDE}>
    <OauthExamplesContent />
  </DocsPage>
);
