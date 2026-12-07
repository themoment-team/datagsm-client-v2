import { DocsPage } from '@/widgets/docs-page';

import { OIDC_EXAMPLES } from '../config/oidcExamples';
import OauthOidcContent from './OauthOidcContent.mdx';

// 문서 'OAuth > OIDC 가이드' 화면이다. Figma에 화면이 없어 v1 문서(/oauth/oidc)를 문서 화면 틀에 옮겼다.
export const OauthOidcPage = () => (
  <DocsPage title="OIDC 가이드" aside={{ type: 'examples', examples: OIDC_EXAMPLES }}>
    <OauthOidcContent />
  </DocsPage>
);
