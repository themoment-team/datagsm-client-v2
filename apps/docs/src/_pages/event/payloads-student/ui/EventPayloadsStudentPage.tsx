import { DocsPage } from '@/widgets/docs-page';

import { EVENT_PAYLOADS_STUDENT_EXAMPLES } from '../config/eventPayloadsStudentExamples';
import EventPayloadsStudentContent from './EventPayloadsStudentContent.mdx';

// 문서 '이벤트 > 이벤트 페이로드 명세 > 학생' 화면이다. Figma에 화면이 없어 v1 문서(event/payloads/student)를 옮겼다.
export const EventPayloadsStudentPage = () => (
  <DocsPage
    title="학생 이벤트 페이로드"
    aside={{ type: 'examples', examples: EVENT_PAYLOADS_STUDENT_EXAMPLES }}
  >
    <EventPayloadsStudentContent />
  </DocsPage>
);
