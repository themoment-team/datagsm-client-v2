import { DocsPage } from '@/widgets/docs-page';

import { SDK_GO_EXAMPLES } from '../config/sdkGoExamples';
import ApiSdkGoContent from './ApiSdkGoContent.mdx';

// 문서 'OpenAPI > SDK > Go' 화면이다. Figma에 화면이 없어 v1 'Go SDK' 문서(/api/sdk/go)를 옮겼다.
export const ApiSdkGoPage = () => (
  <DocsPage title="Go SDK" aside={{ type: 'examples', examples: SDK_GO_EXAMPLES }}>
    <ApiSdkGoContent />
  </DocsPage>
);
