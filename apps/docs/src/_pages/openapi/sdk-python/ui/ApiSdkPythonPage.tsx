import { DocsPage } from '@/widgets/docs-page';

import { SDK_PYTHON_EXAMPLES } from '../config/sdkPythonExamples';
import ApiSdkPythonContent from './ApiSdkPythonContent.mdx';

// 문서 'OpenAPI > SDK > Python' 화면이다. Figma에 화면이 없어 v1 'Python SDK' 문서(/api/sdk/python)를 옮겼다.
export const ApiSdkPythonPage = () => (
  <DocsPage title="Python SDK" aside={{ type: 'examples', examples: SDK_PYTHON_EXAMPLES }}>
    <ApiSdkPythonContent />
  </DocsPage>
);
