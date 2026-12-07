import { DocsPage } from '@/widgets/docs-page';

import { OAUTH_SDK_JAVA_EXAMPLES } from '../config/oauthSdkJavaExamples';
import OauthSdkJavaContent from './OauthSdkJavaContent.mdx';

// 문서 'OAuth > SDK > Java / Kotlin' 화면이다. Figma에 화면이 없어 v1 문서(/oauth/sdk/java)를 옮겼다.
export const OauthSdkJavaPage = () => (
  <DocsPage
    title="OAuth Java / Kotlin SDK"
    aside={{ type: 'examples', examples: OAUTH_SDK_JAVA_EXAMPLES }}
  >
    <OauthSdkJavaContent />
  </DocsPage>
);
