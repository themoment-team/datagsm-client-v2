import { type DocPath, DOCS, DOCS_NAV, getDocsNavTrail } from '@datagsm/core/entities/doc';

// 제목이나 문서 목록 경로(OAuth > HTTP 등)에 검색어가 들어간 문서다(대소문자 무시). 문서 목록 순서가 아니라 경로 순이다.
export const searchDocs = (keyword: string): DocPath[] => {
  const query = keyword.trim().toLowerCase();
  if (!query) return [];
  return (Object.keys(DOCS) as DocPath[]).filter((path) =>
    [DOCS[path].title, ...getDocsNavTrail(DOCS_NAV, path)].some((label) =>
      label.toLowerCase().includes(query),
    ),
  );
};
