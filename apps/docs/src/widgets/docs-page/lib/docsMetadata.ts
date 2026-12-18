import { type DocPath, DOCS } from '@datagsm/core/entities/doc';
import type { Metadata } from 'next';

// 문서 화면의 탭 제목이다. 루트 레이아웃 title.template이 뒤에 ' | DataGSM Docs'를 붙인다.
// 라우트 파일(app/**/page.tsx)이 화면과 같은 문서 경로로 부른다.
export const getDocsMetadata = (path: DocPath): Metadata => ({ title: DOCS[path].title });
