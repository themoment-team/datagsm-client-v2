'use client';

import { useState } from 'react';

import {
  type DocPath,
  DOCS,
  DocView,
  getDocHref,
  getDocSectionId,
} from '@datagsm/core/entities/doc';
import { DocLink } from '@datagsm/core/shared/ui/doc-link';
import { EmptyState } from '@datagsm/core/shared/ui/empty-state';
import { HelpPanel } from '@datagsm/core/shared/ui/help-panel';

import { searchDocs } from '../lib/searchDocs';

interface ShownDoc {
  path: DocPath;
  section?: string;
}

interface RelatedDocsPanelProps {
  // 화면이 고른 문서와 절(소제목). 화면에서 제일 최근에 조작한 카드에 맞춰 바꾼다. 연동 중일 때 이 문서를 보여 준다.
  path: DocPath;
  section?: string;
  // 접힘 여부. HelpPanel처럼 페이지가 들고 PanelLayout의 layout도 함께 바꾼다.
  collapsed: boolean;
  onCollapsedChange: (collapsed: boolean) => void;
  // 지금 앱에서 문서를 보여 주는 경로의 접두어(콘솔은 '/docs'). '문서 사이트에서 열기'와 문서 링크가
  // 이 경로 아래(/docs/oauth/pkce)로 간다. 같은 앱 경로라 HelpPanel이 next/link로 그린다.
  docsBasePath: string;
  className?: string;
}

// Figma "WF/Help panel"(970:390)에 문서를 채운 관련 문서 칸이다(예: 1089:107686 AI 하네스, 1089:130868 OAuth HTTP).
// - 연동 중이면 화면이 고른 문서(path)와 절(section)을 보여 준다. 절은 강조하고 칸을 그 절로 내린다.
// - 칸 안에서 따로 조작하면(문서 검색, 본문의 문서 링크) 연동이 꺼지고 보던 문서에 머문다. 제목을 누르면 다시 연동한다.
// - 검색어가 있으면 본문 대신 맞는 문서 목록(WF/Doc link)을 보여 준다. 누르면 그 문서를 칸에 띄운다.
//   Figma에 검색 결과 화면이 없어 관련 문서 칸의 한 줄 링크(WF/Doc link)로 늘어놓았다.
export const RelatedDocsPanel = ({
  path,
  section,
  collapsed,
  onCollapsedChange,
  docsBasePath,
  className,
}: RelatedDocsPanelProps) => {
  // 연동이 꺼졌을 때 보고 있는 문서. null이면 연동 중이다.
  const [pinned, setPinned] = useState<ShownDoc | null>(null);
  const [search, setSearch] = useState('');

  const shown = pinned ?? { path, section };
  const results = searchDocs(search);

  const openDoc = (next: DocPath) => {
    setPinned({ path: next });
    setSearch('');
  };

  const changeSearch = (value: string) => {
    setSearch(value);
    if (!pinned) setPinned(shown);
  };

  const sync = () => {
    setPinned(null);
    setSearch('');
  };

  const docHref = getDocHref(
    docsBasePath,
    shown.section ? `${shown.path}#${getDocSectionId(shown.section)}` : shown.path,
  );

  return (
    <HelpPanel
      collapsed={collapsed}
      onCollapsedChange={onCollapsedChange}
      synced={!pinned}
      onSync={sync}
      searchValue={search}
      onSearchChange={changeSearch}
      docHref={docHref}
      className={className}
    >
      {!search.trim() ? (
        <DocView
          path={shown.path}
          section={shown.section}
          links={{ basePath: docsBasePath, onOpenDoc: openDoc }}
        />
      ) : results.length > 0 ? (
        <ul aria-label="문서 검색 결과">
          {results.map((result) => (
            <li key={result}>
              <DocLink
                href={getDocHref(docsBasePath, result)}
                onClick={(event) => {
                  if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey)
                    return;
                  event.preventDefault();
                  openDoc(result);
                }}
              >
                {DOCS[result].title}
              </DocLink>
            </li>
          ))}
        </ul>
      ) : (
        <EmptyState title="검색 결과가 없습니다" description="다른 낱말로 검색해 보세요." />
      )}
    </HelpPanel>
  );
};
