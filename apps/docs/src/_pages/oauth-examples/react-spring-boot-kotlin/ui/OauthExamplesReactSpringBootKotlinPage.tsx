import { DocsPage } from '@/widgets/docs-page';

import { REACT_SPRING_BOOT_KOTLIN_EXAMPLES } from '../config/reactSpringBootKotlinExamples';
import OauthExamplesReactSpringBootKotlinContent from './OauthExamplesReactSpringBootKotlinContent.mdx';

// 문서 'OAuth > Examples > React + Spring Boot (Kotlin)' 화면이다 (v1 oauth/examples/react-spring-boot-kotlin).
export const OauthExamplesReactSpringBootKotlinPage = () => (
  <DocsPage
    title="React + Spring Boot (Kotlin)"
    aside={{ type: 'examples', examples: REACT_SPRING_BOOT_KOTLIN_EXAMPLES }}
  >
    <OauthExamplesReactSpringBootKotlinContent />
  </DocsPage>
);
