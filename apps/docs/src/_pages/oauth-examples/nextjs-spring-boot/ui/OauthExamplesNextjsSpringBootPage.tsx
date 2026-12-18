import { DocsPage } from '@/widgets/docs-page';

import { NEXTJS_SPRING_BOOT_EXAMPLES } from '../config/nextjsSpringBootExamples';

// 문서 'OAuth > Examples > Next.js + Spring Boot' 화면이다 (v1 oauth/examples/nextjs-spring-boot).
export const OauthExamplesNextjsSpringBootPage = () => (
  <DocsPage
    path="/oauth/examples/nextjs-spring-boot"
    aside={{ type: 'examples', examples: NEXTJS_SPRING_BOOT_EXAMPLES }}
  />
);
