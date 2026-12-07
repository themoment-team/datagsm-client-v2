import { DocsPage } from '@/widgets/docs-page';

import { EVENT_PAYLOADS_PROJECT_EXAMPLES } from '../config/eventPayloadsProjectExamples';
import EventPayloadsProjectContent from './EventPayloadsProjectContent.mdx';

// 문서 '이벤트 > 이벤트 페이로드 명세 > 프로젝트' 화면이다. Figma에 화면이 없어 v1 문서(event/payloads/project)를 옮겼다.
export const EventPayloadsProjectPage = () => (
  <DocsPage
    title="프로젝트 이벤트 페이로드"
    aside={{ type: 'examples', examples: EVENT_PAYLOADS_PROJECT_EXAMPLES }}
  >
    <EventPayloadsProjectContent />
  </DocsPage>
);
