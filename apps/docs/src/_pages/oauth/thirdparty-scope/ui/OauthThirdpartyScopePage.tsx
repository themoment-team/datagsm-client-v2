import { DocsPage } from '@/widgets/docs-page';

import { THIRDPARTY_SCOPE_EXAMPLES } from '../config/thirdpartyScopeExamples';
import OauthThirdpartyScopeContent from './OauthThirdpartyScopeContent.mdx';

// 문서 'OAuth > 서드파티 권한 범위' 화면이다 (Figma "Pane/서드파티 권한 범위" 1089:129132, "Pane/예시" 1089:129193).
export const OauthThirdpartyScopePage = () => (
  <DocsPage
    title="서드파티 권한 범위"
    aside={{ type: 'examples', examples: THIRDPARTY_SCOPE_EXAMPLES }}
  >
    <OauthThirdpartyScopeContent />
  </DocsPage>
);
