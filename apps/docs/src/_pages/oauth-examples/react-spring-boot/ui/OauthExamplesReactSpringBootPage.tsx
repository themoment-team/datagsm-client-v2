import { DocsPage } from '@/widgets/docs-page';

import { REACT_SPRING_BOOT_EXAMPLES } from '../config/reactSpringBootExamples';

// 문서 'OAuth > Examples > React + Spring Boot (BFF)' 화면이다 (v1 oauth/examples/react-spring-boot).
export const OauthExamplesReactSpringBootPage = () => (
  <DocsPage
    path="/oauth/examples/react-spring-boot"
    aside={{ type: 'examples', examples: REACT_SPRING_BOOT_EXAMPLES }}
  />
);
