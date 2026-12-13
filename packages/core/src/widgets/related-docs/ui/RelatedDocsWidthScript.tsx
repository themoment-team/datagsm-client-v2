import { RELATED_DOCS_WIDTH_SCRIPT } from '../model/relatedDocsWidth';

// 저장한 관련 문서 칸 폭을 그리기 전에 적용한다. RelatedDocsLayout을 쓰는 앱의 레이아웃이 한 번 그린다.
// 서버 컴포넌트로 두어 스크립트가 서버 HTML에만 들어가게 한다(클라이언트 컴포넌트의 <script>는 실행되지 않는다).
// <html> style을 바꾸므로 루트 layout의 <html>에 suppressHydrationWarning이 필요하다(테마 때문에 이미 있다).
export const RelatedDocsWidthScript = () => (
  <script dangerouslySetInnerHTML={{ __html: RELATED_DOCS_WIDTH_SCRIPT }} />
);
