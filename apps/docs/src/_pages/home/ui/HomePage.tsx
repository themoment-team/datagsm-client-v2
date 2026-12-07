import { DocsPage } from '@/widgets/docs-page';

// 문서 '개요' 화면이다. 본문과 바로 가기 칸은 Figma "문서 / 개요"를 옮길 때 채운다.
export const HomePage = () => (
  <DocsPage title="개요" aside={{ type: 'links', title: '바로 가기', links: [] }}>
    {null}
  </DocsPage>
);
