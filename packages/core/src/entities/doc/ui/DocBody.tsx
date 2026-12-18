import { type DocPath, DOCS } from '../config/docs';
import { DOC_MDX_COMPONENTS } from './docMdxComponents';
import { DocSections } from './DocSections';
import { renderDoc } from './renderDoc';

interface DocBodyProps {
  path: DocPath;
}

// 문서 앱 화면의 본문이다. 서버 컴포넌트라 본문은 HTML로만 내려가고 클라이언트 JS 청크에 들어가지 않는다.
// 본문 링크는 next/link로 그려 문서 사이를 앱 안에서 옮긴다(DOC_MDX_COMPONENTS).
// 관련 문서 칸은 칸 안에서 문서를 바꿔야 해서 클라이언트에서 불러오는 DocContent를 쓴다.
export const DocBody = async ({ path }: DocBodyProps) => {
  const { default: Content } = await DOCS[path].load();
  return <DocSections content={renderDoc(Content, DOC_MDX_COMPONENTS)} />;
};
