import { DocsPage } from '@/widgets/docs-page';

import { AI_HARNESS_EXAMPLES } from '../config/aiHarnessExamples';
import ProjectAiHarnessContent from './ProjectAiHarnessContent.mdx';

// 문서 '프로젝트 > AI 하네스' 화면이다 (Figma "Pane/AI 하네스" 1089:130683, "Pane/예시" 1089:130749).
export const ProjectAiHarnessPage = () => (
  <DocsPage title="AI 하네스" aside={{ type: 'examples', examples: AI_HARNESS_EXAMPLES }}>
    <ProjectAiHarnessContent />
  </DocsPage>
);
