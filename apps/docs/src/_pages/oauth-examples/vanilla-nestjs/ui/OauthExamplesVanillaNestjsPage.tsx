import { DocsPage } from '@/widgets/docs-page';

import { VANILLA_NESTJS_EXAMPLES } from '../config/vanillaNestjsExamples';

// 문서 'OAuth > Examples > Vanilla JS + NestJS' 화면이다 (v1 oauth/examples/vanilla-nestjs).
export const OauthExamplesVanillaNestjsPage = () => (
  <DocsPage
    path="/oauth/examples/vanilla-nestjs"
    aside={{ type: 'examples', examples: VANILLA_NESTJS_EXAMPLES }}
  />
);
