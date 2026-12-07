import { DocsPage } from '@/widgets/docs-page';

import { SDK_DOTNET_EXAMPLES } from '../config/sdkDotnetExamples';
import ApiSdkDotnetContent from './ApiSdkDotnetContent.mdx';

// 문서 'OpenAPI > SDK > .NET' 화면이다. Figma에 화면이 없어 v1 '.NET SDK' 문서(/api/sdk/dotnet)를 옮겼다.
export const ApiSdkDotnetPage = () => (
  <DocsPage title=".NET SDK" aside={{ type: 'examples', examples: SDK_DOTNET_EXAMPLES }}>
    <ApiSdkDotnetContent />
  </DocsPage>
);
