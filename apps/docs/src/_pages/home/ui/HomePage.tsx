// TS 6은 @types를 저절로 읽지 않아 .mdx import 타입(@types/mdx)을 여기서 불러온다.
/// <reference types="mdx" />
import { DocsPage } from '@/widgets/docs-page';

import HomeContent from './HomeContent.mdx';

// 문서 '개요' 화면이다 (Figma "Pane/개요" 887:3661).
export const HomePage = () => (
  <DocsPage title="개요" aside={{ type: 'links', title: '바로 가기', links: [] }}>
    <HomeContent />
  </DocsPage>
);
