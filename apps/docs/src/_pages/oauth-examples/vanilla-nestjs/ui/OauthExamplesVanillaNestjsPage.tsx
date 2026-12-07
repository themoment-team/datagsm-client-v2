import { DocsPage } from '@/widgets/docs-page';

import { VANILLA_NESTJS_EXAMPLES } from '../config/vanillaNestjsExamples';
import OauthExamplesVanillaNestjsContent from './OauthExamplesVanillaNestjsContent.mdx';

// 문서 'OAuth > Examples > Vanilla JS + NestJS' 화면이다 (v1 oauth/examples/vanilla-nestjs).
export const OauthExamplesVanillaNestjsPage = () => (
  <DocsPage
    title="Vanilla JS + NestJS"
    aside={{ type: 'examples', examples: VANILLA_NESTJS_EXAMPLES }}
  >
    <OauthExamplesVanillaNestjsContent />
  </DocsPage>
);
