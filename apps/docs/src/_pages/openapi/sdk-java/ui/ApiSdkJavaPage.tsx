import { DocsPage } from '@/widgets/docs-page';

import { SDK_JAVA_EXAMPLES } from '../config/sdkJavaExamples';

// 문서 'OpenAPI > SDK > Java / Kotlin' 화면이다. Figma에 화면이 없어 v1 'Java / Kotlin SDK' 문서(/api/sdk/java)를 옮겼다.
export const ApiSdkJavaPage = () => (
  <DocsPage path="/api/sdk/java" aside={{ type: 'examples', examples: SDK_JAVA_EXAMPLES }} />
);
