import { DocsPage } from '@/widgets/docs-page';

import { REACT_SPRING_BOOT_EXAMPLES } from '../config/reactSpringBootExamples';
import OauthExamplesReactSpringBootContent from './OauthExamplesReactSpringBootContent.mdx';

// 문서 'OAuth > Examples > React + Spring Boot (BFF)' 화면이다 (v1 oauth/examples/react-spring-boot).
export const OauthExamplesReactSpringBootPage = () => (
  <DocsPage
    title="React + Spring Boot (BFF)"
    aside={{ type: 'examples', examples: REACT_SPRING_BOOT_EXAMPLES }}
  >
    <OauthExamplesReactSpringBootContent />
  </DocsPage>
);
