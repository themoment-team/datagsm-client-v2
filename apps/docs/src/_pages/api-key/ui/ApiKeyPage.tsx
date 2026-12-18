import { DocsPage } from '@/widgets/docs-page';

import { API_KEY_ASIDE } from '../config/apiKeyAside';

// 문서 'API 키 발급' 화면이다 (Figma "Pane/API 키 발급" 887:3818, "Pane/관련 문서" 887:3862).
export const ApiKeyPage = () => <DocsPage path="/api-key" aside={API_KEY_ASIDE} />;
