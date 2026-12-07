'use client';

import { useId, useState } from 'react';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

import { cn } from '@datagsm/core/shared/lib';
import { ChevronDownIcon, ChevronRightIcon } from '@datagsm/core/shared/ui/icon';
import { Panel, PanelTitle } from '@datagsm/core/shared/ui/panel-layout';
import { SearchField } from '@datagsm/core/shared/ui/search-field';

import { DOCS_NAV } from '../config/docsNav';
import {
  filterDocsNav,
  getActiveDocsNavGroupKeys,
  getDocsNavGroupKey,
  isDocsNavGroup,
} from '../lib/docsNav';
import type { DocsNavGroup, DocsNavItem } from '../model/docsNav';

interface DocsNavListProps {
  items: DocsNavItem[];
  parentKey: string;
  pathname: string;
  isOpen: (key: string) => boolean;
  onToggle: (key: string) => void;
  id?: string;
}

interface DocsNavGroupItemProps extends Omit<DocsNavListProps, 'items' | 'id'> {
  group: DocsNavGroup;
}

// 줄 높이는 Figma 32다. 이름이 길어 두 줄이 되면 줄이 늘어난다(Figma 글자가 word-break라 접히는 것을 따른다).
// hover 모양은 Figma에 없어 AppSidebar 메뉴처럼 wf/hover를 깐다.
const rowClassName = 'flex min-h-8 w-full items-center gap-2 rounded px-3 py-0.5 text-left';

// 바깥 목록은 줄 사이 4, 묶음 안 목록은 왼쪽 1px line 선·안쪽 12에 줄 사이 2다(Figma "tree", "children").
const DocsNavList = ({ items, parentKey, id, ...rest }: DocsNavListProps) => (
  <ul
    id={id}
    className={cn('flex flex-col', parentKey ? 'gap-0.5 border-l border-line pl-3' : 'gap-1')}
  >
    {items.map((item) =>
      isDocsNavGroup(item) ? (
        <DocsNavGroupItem key={item.label} group={item} parentKey={parentKey} {...rest} />
      ) : (
        <li key={item.href}>
          {/* Figma "doc"(링크): 글자 body-16-regular text, 지금 페이지는 wf/row-selected 면. */}
          <Link
            href={item.href}
            aria-current={item.href === rest.pathname ? 'page' : undefined}
            className={cn(
              rowClassName,
              'text-body-16-regular text-foreground not-aria-[current=page]:hover:bg-hover aria-[current=page]:bg-row-selected',
            )}
          >
            {item.label}
          </Link>
        </li>
      ),
    )}
  </ul>
);

// Figma "doc"(묶음): 글자 label-14 text-muted, 오른쪽 끝 chevron(펼침 down, 접힘 right)은 글자색을 따른다.
// 묶음 줄과 아래 목록 사이는 바깥 목록과 같은 간격이다.
const DocsNavGroupItem = ({
  group,
  parentKey,
  isOpen,
  onToggle,
  ...rest
}: DocsNavGroupItemProps) => {
  const listId = useId();
  const key = getDocsNavGroupKey(parentKey, group.label);
  const open = isOpen(key);

  return (
    <li className={cn('flex flex-col', parentKey ? 'gap-0.5' : 'gap-1')}>
      <button
        type="button"
        aria-expanded={open}
        aria-controls={open ? listId : undefined}
        onClick={() => onToggle(key)}
        className={cn(
          rowClassName,
          'cursor-pointer text-label-14 text-foreground-muted hover:bg-hover',
        )}
      >
        <span className="min-w-0 flex-1">{group.label}</span>
        {open ? <ChevronDownIcon /> : <ChevronRightIcon />}
      </button>
      {open && (
        <DocsNavList
          id={listId}
          items={group.children}
          parentKey={key}
          isOpen={isOpen}
          onToggle={onToggle}
          {...rest}
        />
      )}
    </li>
  );
};

interface DocsSidebarProps {
  className?: string;
}

// Figma DataGSMv2 "Pane/문서 목록"(node 1101:113041)을 옮겼다. 문서 화면 왼쪽 칸이다.
// PanelLayout 'docs-toc'·'docs-example'의 첫 칸(320)에 넣는다.
// 아직 쓰는 페이지가 개요(home) 하나라 이 페이지 세그먼트에 둔다. 두 번째 문서 페이지가 생기면 config·lib·model과 함께 widgets로 옮긴다.
// - 바탕: HelpPanel과 같은 유리 면(wf/glass-fill, 오른쪽 1px wf/glass-line, WF/Glass 블러).
// - 머리: 제목 '문서'(PanelTitle)와 문서 검색. 안쪽 여백 24와 사이 간격 32는 Panel이 정한다. 목록만 스크롤된다.
// - 펼침: 지금 페이지를 담은 묶음이 펼쳐져 있다. 페이지를 옮기면 새 페이지의 묶음을 더 펼치고, 직접 접은 묶음은 그대로 둔다.
// - 검색: 이름에 검색어가 들어간 줄만 보여 주고 남은 묶음은 모두 펼친다. 검색 중 접은 묶음은 검색어가 바뀌면 다시 펼친다.
//   검색 결과가 없을 때의 모양은 Figma에 없어 안내 문구 한 줄만 둔다.
export const DocsSidebar = ({ className }: DocsSidebarProps) => {
  const pathname = usePathname();
  const titleId = useId();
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
  const items = searching ? filterDocsNav(DOCS_NAV, keyword) : DOCS_NAV;

  const isOpen = (key: string) => (searching ? !closedSearchKeys.has(key) : openKeys.has(key));

  const toggleKey = (keys: Set<string>, key: string) => {
    const next = new Set(keys);
    if (next.has(key)) next.delete(key);
    else next.add(key);
    return next;
  };

  const handleToggle = (key: string) => {
    if (searching) setClosedSearchKeys((keys) => toggleKey(keys, key));
    else setOpenKeys((keys) => toggleKey(keys, key));
  };

  const handleSearch = (value: string) => {
    setKeyword(value);
    setClosedSearchKeys(new Set());
  };

  return (
    <Panel
      aria-labelledby={titleId}
      className={cn('border-r border-glass-line bg-glass-fill backdrop-blur-glass', className)}
      header={
        <>
          <PanelTitle id={titleId}>문서</PanelTitle>
          <SearchField label="문서 검색" value={keyword} onChange={handleSearch} />
        </>
      }
    >
      <nav aria-label="문서 목록">
        {items.length > 0 ? (
          <DocsNavList
            items={items}
            parentKey=""
            pathname={pathname}
            isOpen={isOpen}
            onToggle={handleToggle}
          />
        ) : (
          <p className="px-3 text-body-16-regular text-foreground-muted">검색 결과가 없습니다</p>
        )}
      </nav>
    </Panel>
  );
};
