import { DocsPage } from '@/widgets/docs-page';

import { SDK_JAVA_EXAMPLES } from '../config/sdkJavaExamples';
import ApiSdkJavaContent from './ApiSdkJavaContent.mdx';

// 문서 'OpenAPI > SDK > Java / Kotlin' 화면이다. Figma에 화면이 없어 v1 'Java / Kotlin SDK' 문서(/api/sdk/java)를 옮겼다.
export const ApiSdkJavaPage = () => (
  <DocsPage title="Java / Kotlin SDK" aside={{ type: 'examples', examples: SDK_JAVA_EXAMPLES }}>
    <ApiSdkJavaContent />
  </DocsPage>
);
