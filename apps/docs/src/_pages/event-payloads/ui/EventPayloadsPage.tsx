import { DocsPage } from '@/widgets/docs-page';

import { EVENT_PAYLOADS_EXAMPLES } from '../config/eventPayloadsExamples';
import EventPayloadsContent from './EventPayloadsContent.mdx';

// 문서 '이벤트 > 이벤트 페이로드 명세' 화면이다 (Figma "Pane/이벤트 페이로드 명세" 1089:130106, "Pane/예시" 1089:130170).
export const EventPayloadsPage = () => (
  <DocsPage
    title="이벤트 페이로드 명세"
    aside={{ type: 'examples', examples: EVENT_PAYLOADS_EXAMPLES }}
  >
    <EventPayloadsContent />
  </DocsPage>
);
