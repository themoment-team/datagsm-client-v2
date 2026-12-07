import { DocsPage } from '@/widgets/docs-page';

import { DESIGN_ASIDE } from '../config/designAside';
import OauthDesignContent from './OauthDesignContent.mdx';

// 문서 '로그인 버튼 디자인 가이드' 화면이다 (Figma "Pane/로그인 버튼 디자인 가이드" 1089:129338, "Pane/관련 문서" 1089:129372).
export const OauthDesignPage = () => (
  <DocsPage title="로그인 버튼 디자인 가이드" aside={DESIGN_ASIDE}>
    <OauthDesignContent />
  </DocsPage>
);
