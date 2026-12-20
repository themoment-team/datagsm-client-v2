import { type DocPath, DOCS } from '@datagsm/core/entities/doc';
import type { Metadata } from 'next';

import { DOCS_DESCRIPTIONS } from '../config/docsDescriptions';

// 문서 화면의 메타데이터다. 라우트 파일(app/**/page.tsx)이 화면과 같은 문서 경로로 부른다.
// 탭 제목은 루트 레이아웃 title.template이 뒤에 ' | DataGSM Docs'를 붙인다.
// canonical은 문서 경로이고, 루트 레이아웃 metadataBase(APP_DOCS_URL)가 절대 URL로 바꾼다.
export const getDocsMetadata = (path: DocPath): Metadata => ({
  title: DOCS[path].title,
  description: DOCS_DESCRIPTIONS[path],
  alternates: { canonical: path },
});
