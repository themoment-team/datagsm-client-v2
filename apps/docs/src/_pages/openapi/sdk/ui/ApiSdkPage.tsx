import { DocsPage } from '@/widgets/docs-page';

import { SDK_ASIDE } from '../config/sdkAside';

// 문서 'OpenAPI > SDK' 화면이다 (Figma "Pane/OpenAPI SDK" 1089:128732, "Pane/관련 문서" 1089:128787).
export const ApiSdkPage = () => <DocsPage path="/api/sdk" aside={SDK_ASIDE} />;
