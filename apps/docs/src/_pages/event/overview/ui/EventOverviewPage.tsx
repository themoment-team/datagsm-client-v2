import { DocsPage } from '@/widgets/docs-page';

import { EVENT_OVERVIEW_ASIDE } from '../config/eventOverviewAside';
import EventOverviewContent from './EventOverviewContent.mdx';

// 문서 '이벤트 > 개요' 화면이다. Figma에 화면이 없어 v1 문서(event/page.mdx)를 옮겼다.
export const EventOverviewPage = () => (
  <DocsPage title="이벤트 개요" aside={EVENT_OVERVIEW_ASIDE}>
    <EventOverviewContent />
  </DocsPage>
);
