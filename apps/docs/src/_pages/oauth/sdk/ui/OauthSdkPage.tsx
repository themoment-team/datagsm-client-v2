import { DocsPage } from '@/widgets/docs-page';

import { OAUTH_SDK_ASIDE } from '../config/oauthSdkAside';
import OauthSdkContent from './OauthSdkContent.mdx';

// 문서 'OAuth > SDK' 화면이다 (Figma "Pane/OAuth SDK" 1089:129930, "Pane/관련 문서" 1089:129973).
export const OauthSdkPage = () => (
  <DocsPage title="OAuth SDK" aside={OAUTH_SDK_ASIDE}>
    <OauthSdkContent />
  </DocsPage>
);
