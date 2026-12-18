import { DocsPage } from '@/widgets/docs-page';

import { SCOPES_EXAMPLES } from '../config/scopesExamples';

// 문서 'OAuth > 권한 범위' 화면이다. Figma에 화면이 없어 v1 문서(/oauth/scopes)를 문서 화면 틀에 옮겼다.
export const OauthScopesPage = () => (
  <DocsPage path="/oauth/scopes" aside={{ type: 'examples', examples: SCOPES_EXAMPLES }} />
);
