import { DocsPage } from '@/widgets/docs-page';

import { OAUTH_SDK_REACT_EXAMPLES } from '../config/oauthSdkReactExamples';
import OauthSdkReactContent from './OauthSdkReactContent.mdx';

// 문서 'OAuth > SDK > React' 화면이다. Figma에 화면이 없어 v1 문서(/oauth/sdk/react)를 옮겼다.
export const OauthSdkReactPage = () => (
  <DocsPage
    title="OAuth React SDK"
    aside={{ type: 'examples', examples: OAUTH_SDK_REACT_EXAMPLES }}
  >
    <OauthSdkReactContent />
  </DocsPage>
);
