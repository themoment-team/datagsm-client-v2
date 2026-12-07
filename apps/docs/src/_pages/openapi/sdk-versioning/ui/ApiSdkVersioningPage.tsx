import { DocsPage } from '@/widgets/docs-page';

import { SDK_VERSIONING_ASIDE } from '../config/sdkVersioningAside';
import ApiSdkVersioningContent from './ApiSdkVersioningContent.mdx';

// 문서 'OpenAPI > SDK > SDK 버저닝 컨벤션' 화면이다. Figma에 화면이 없어 v1 문서(/api/sdk/versioning)를 옮겼다.
export const ApiSdkVersioningPage = () => (
  <DocsPage title="SDK 버저닝 컨벤션" aside={SDK_VERSIONING_ASIDE}>
    <ApiSdkVersioningContent />
  </DocsPage>
);
