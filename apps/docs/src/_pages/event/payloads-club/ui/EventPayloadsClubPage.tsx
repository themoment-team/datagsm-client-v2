import { DocsPage } from '@/widgets/docs-page';

import { EVENT_PAYLOADS_CLUB_EXAMPLES } from '../config/eventPayloadsClubExamples';
import EventPayloadsClubContent from './EventPayloadsClubContent.mdx';

// 문서 '이벤트 > 이벤트 페이로드 명세 > 동아리' 화면이다. Figma에 화면이 없어 v1 문서(event/payloads/club)를 옮겼다.
export const EventPayloadsClubPage = () => (
  <DocsPage
    title="동아리 이벤트 페이로드"
    aside={{ type: 'examples', examples: EVENT_PAYLOADS_CLUB_EXAMPLES }}
  >
    <EventPayloadsClubContent />
  </DocsPage>
);
