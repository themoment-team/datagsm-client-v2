import { DocsPage } from '@/widgets/docs-page';

import { OAUTH_SDK_GO_EXAMPLES } from '../config/oauthSdkGoExamples';

// 문서 'OAuth > SDK > Go' 화면이다. Figma에 화면이 없어 v1 문서(/oauth/sdk/go)를 옮겼다.
export const OauthSdkGoPage = () => (
  <DocsPage path="/oauth/sdk/go" aside={{ type: 'examples', examples: OAUTH_SDK_GO_EXAMPLES }} />
);
