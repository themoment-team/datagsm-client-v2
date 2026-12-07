import { DocsPage } from '@/widgets/docs-page';

import { OAUTH_SDK_VERSIONING_ASIDE } from '../config/oauthSdkVersioningAside';
import OauthSdkVersioningContent from './OauthSdkVersioningContent.mdx';

// 문서 'OAuth > SDK > SDK 버저닝 컨벤션' 화면이다. Figma에 화면이 없어 v1 문서(/oauth/sdk/versioning)를 옮겼다.
export const OauthSdkVersioningPage = () => (
  <DocsPage title="OAuth SDK 버저닝 컨벤션" aside={OAUTH_SDK_VERSIONING_ASIDE}>
    <OauthSdkVersioningContent />
  </DocsPage>
);
