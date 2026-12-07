import { DocsPage } from '@/widgets/docs-page';

import { API_KEY_ASIDE } from '../config/apiKeyAside';
import ApiKeyContent from './ApiKeyContent.mdx';

// 문서 'API 키 발급' 화면이다 (Figma "Pane/API 키 발급" 887:3818, "Pane/관련 문서" 887:3862).
export const ApiKeyPage = () => (
  <DocsPage title="API 키 발급" aside={API_KEY_ASIDE}>
    <ApiKeyContent />
  </DocsPage>
);
