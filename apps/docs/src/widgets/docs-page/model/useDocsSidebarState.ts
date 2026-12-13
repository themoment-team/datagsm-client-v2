'use client';

import { createContext, useState } from 'react';

import { usePathname } from 'next/navigation';

import { DOCS_NAV, filterDocsNav, getActiveDocsNavGroupKeys } from '@datagsm/core/entities/doc';

const toggleKey = (keys: Set<string>, key: string) => {
  const next = new Set(keys);
  if (next.has(key)) next.delete(key);
  else next.add(key);
  return next;
};

// 문서 목록의 펼친 묶음과 검색어다.
// - 펼침: 지금 페이지를 담은 묶음이 펼쳐져 있다. 페이지를 옮기면 새 페이지의 묶음을 더 펼치고, 직접 접은 묶음은 그대로 둔다.
// - 검색: 이름에 검색어가 들어간 줄만 보여 주고 남은 묶음은 모두 펼친다. 검색 중 접은 묶음은 검색어가 바뀌면 다시 펼친다.
export const useDocsSidebarState = () => {
  const pathname = usePathname();
  const [keyword, setKeyword] = useState('');
  const [openKeys, setOpenKeys] = useState(
    () => new Set(getActiveDocsNavGroupKeys(DOCS_NAV, pathname)),
  );
  const [closedSearchKeys, setClosedSearchKeys] = useState<Set<string>>(() => new Set());
  const [prevPathname, setPrevPathname] = useState(pathname);

  // 페이지를 옮기면 렌더 중에 새 페이지의 묶음을 펼친다(effect를 쓰면 접힌 목록이 한 번 그려진다).
  if (pathname !== prevPathname) {
    setPrevPathname(pathname);
    setOpenKeys((keys) => new Set([...keys, ...getActiveDocsNavGroupKeys(DOCS_NAV, pathname)]));
  }

  const searching = keyword.trim() !== '';

  return {
    pathname,
    keyword,
    items: searching ? filterDocsNav(DOCS_NAV, keyword) : DOCS_NAV,
    isOpen: (key: string) => (searching ? !closedSearchKeys.has(key) : openKeys.has(key)),
    toggle: (key: string) => {
      if (searching) setClosedSearchKeys((keys) => toggleKey(keys, key));
      else setOpenKeys((keys) => toggleKey(keys, key));
    },
    search: (value: string) => {
      setKeyword(value);
      setClosedSearchKeys(new Set());
    },
  };
};

export type DocsSidebarState = ReturnType<typeof useDocsSidebarState>;

// 문서 앱 공통 레이아웃(DocsSidebarProvider)이 넘기는 문서 목록 상태다.
export const DocsSidebarStateContext = createContext<DocsSidebarState | null>(null);
