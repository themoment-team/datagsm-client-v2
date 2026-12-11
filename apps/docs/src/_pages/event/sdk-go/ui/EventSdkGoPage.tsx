import { DocsPage } from '@/widgets/docs-page';

import { EVENT_SDK_GO_EXAMPLES } from '../config/eventSdkGoExamples';

// 문서 '이벤트 > Go SDK' 화면이다. Figma에 화면이 없어 v1 문서(event/sdk/go)를 옮겼다.
export const EventSdkGoPage = () => (
  <DocsPage path="/event/sdk/go" aside={{ type: 'examples', examples: EVENT_SDK_GO_EXAMPLES }} />
);
