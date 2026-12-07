// TypeScript 6은 @types를 저절로 불러오지 않아 *.mdx 모듈 타입(@types/mdx)을 직접 가리킨다.
/// <reference types="mdx" />
import { DocsPage } from '@/widgets/docs-page';

import ApiKeyContent from './ApiKeyContent.mdx';

// 문서 'API 키 발급' 화면이다 (Figma "Pane/API 키 발급" 887:3818).
export const ApiKeyPage = () => (
  <DocsPage title="API 키 발급" aside={{ type: 'links', title: '관련 문서', links: [] }}>
    <ApiKeyContent />
  </DocsPage>
);
