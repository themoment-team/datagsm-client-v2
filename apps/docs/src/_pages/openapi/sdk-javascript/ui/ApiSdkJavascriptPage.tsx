import { DocsPage } from '@/widgets/docs-page';

import { SDK_JAVASCRIPT_EXAMPLES } from '../config/sdkJavascriptExamples';
import ApiSdkJavascriptContent from './ApiSdkJavascriptContent.mdx';

// 문서 'OpenAPI > SDK > JavaScript / TypeScript' 화면이다. Figma에 화면이 없어 v1 'JavaScript / TypeScript SDK' 문서(/api/sdk/javascript)를 옮겼다.
export const ApiSdkJavascriptPage = () => (
  <DocsPage
    title="JavaScript / TypeScript SDK"
    aside={{ type: 'examples', examples: SDK_JAVASCRIPT_EXAMPLES }}
  >
    <ApiSdkJavascriptContent />
  </DocsPage>
);
