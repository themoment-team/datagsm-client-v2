import { DocsPage } from '@/widgets/docs-page';

import { REACT_SPRING_BOOT_KOTLIN_EXAMPLES } from '../config/reactSpringBootKotlinExamples';

// 문서 'OAuth > Examples > React + Spring Boot (Kotlin)' 화면이다 (v1 oauth/examples/react-spring-boot-kotlin).
export const OauthExamplesReactSpringBootKotlinPage = () => (
  <DocsPage
    path="/oauth/examples/react-spring-boot-kotlin"
    aside={{ type: 'examples', examples: REACT_SPRING_BOOT_KOTLIN_EXAMPLES }}
  />
);
