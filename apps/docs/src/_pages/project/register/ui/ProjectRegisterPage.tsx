import { DocsPage } from '@/widgets/docs-page';

import { PROJECT_REGISTER_ASIDE } from '../config/projectRegisterAside';

// 문서 '프로젝트 > 프로젝트 등록' 화면이다 (Figma "Pane/프로젝트 등록" 1089:130481, "Pane/관련 문서" 1089:130558).
export const ProjectRegisterPage = () => (
  <DocsPage path="/project/register" aside={PROJECT_REGISTER_ASIDE} />
);
