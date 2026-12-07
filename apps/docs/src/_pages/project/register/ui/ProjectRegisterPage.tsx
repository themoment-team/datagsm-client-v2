import { DocsPage } from '@/widgets/docs-page';

import { PROJECT_REGISTER_ASIDE } from '../config/projectRegisterAside';
import ProjectRegisterContent from './ProjectRegisterContent.mdx';

// 문서 '프로젝트 > 프로젝트 등록' 화면이다 (Figma "Pane/프로젝트 등록" 1089:130481, "Pane/관련 문서" 1089:130558).
export const ProjectRegisterPage = () => (
  <DocsPage title="프로젝트 등록" aside={PROJECT_REGISTER_ASIDE}>
    <ProjectRegisterContent />
  </DocsPage>
);
