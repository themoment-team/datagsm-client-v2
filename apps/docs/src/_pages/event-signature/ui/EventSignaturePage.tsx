import { DocsPage } from '@/widgets/docs-page';

import { EVENT_SIGNATURE_EXAMPLES } from '../config/eventSignatureExamples';
import EventSignatureContent from './EventSignatureContent.mdx';

// 문서 '이벤트 > 서명 검증 가이드' 화면이다 (Figma "Pane/서명 검증 가이드" 1089:130306, "Pane/예시" 1089:130348).
export const EventSignaturePage = () => (
  <DocsPage
    title="서명 검증 가이드"
    aside={{ type: 'examples', examples: EVENT_SIGNATURE_EXAMPLES }}
  >
    <EventSignatureContent />
  </DocsPage>
);
