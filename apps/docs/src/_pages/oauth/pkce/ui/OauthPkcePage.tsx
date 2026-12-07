import { DocsPage } from '@/widgets/docs-page';

import { PKCE_EXAMPLES } from '../config/pkceExamples';
import OauthPkceContent from './OauthPkceContent.mdx';

// 문서 'OAuth > PKCE 가이드' 화면이다 (Figma "Pane/PKCE 가이드" 905:3583, "Pane/예시" 905:3620).
export const OauthPkcePage = () => (
  <DocsPage title="PKCE 가이드" aside={{ type: 'examples', examples: PKCE_EXAMPLES }}>
    <OauthPkceContent />
  </DocsPage>
);
