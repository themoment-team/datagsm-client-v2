import { DocsPage } from '@/widgets/docs-page';

import { EVENT_PAYLOADS_CLUB_EXAMPLES } from '../config/eventPayloadsClubExamples';

// 문서 '이벤트 > 이벤트 페이로드 명세 > 동아리' 화면이다. Figma에 화면이 없어 v1 문서(event/payloads/club)를 옮겼다.
export const EventPayloadsClubPage = () => (
  <DocsPage
    path="/event/payloads/club"
    aside={{ type: 'examples', examples: EVENT_PAYLOADS_CLUB_EXAMPLES }}
  />
);
