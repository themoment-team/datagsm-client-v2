import { DocsPage } from '@/widgets/docs-page';

import { OAUTH_SDK_VERSIONING_ASIDE } from '../config/oauthSdkVersioningAside';

// 문서 'OAuth > SDK > SDK 버저닝 컨벤션' 화면이다. Figma에 화면이 없어 v1 문서(/oauth/sdk/versioning)를 옮겼다.
export const OauthSdkVersioningPage = () => (
  <DocsPage path="/oauth/sdk/versioning" aside={OAUTH_SDK_VERSIONING_ASIDE} />
);
