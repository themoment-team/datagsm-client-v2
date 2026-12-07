import { DocsPage } from '@/widgets/docs-page';

import { STUDENT_EXAMPLES } from '../config/studentExamples';
import ApiHttpStudentContent from './ApiHttpStudentContent.mdx';

// 문서 'OpenAPI > HTTP > 학생 데이터' 화면이다 (Figma "Pane/학생 데이터 OpenAPI" 1089:127040, "Pane/예시" 1089:127117).
export const ApiHttpStudentPage = () => (
  <DocsPage title="학생 데이터 OpenAPI" aside={{ type: 'examples', examples: STUDENT_EXAMPLES }}>
    <ApiHttpStudentContent />
  </DocsPage>
);
