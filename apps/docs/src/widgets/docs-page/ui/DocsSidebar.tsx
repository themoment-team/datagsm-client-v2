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
  // 0이 맨 위 목록이다. 글자 모양과 들여쓰기가 깊이로 정해진다.
  depth: number;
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
// hover 줄은 wf/row-hover 면이다(Figma "케이스 / 공통 · 문서 목록 호버" 1089:135587). 지금 페이지 줄은 wf/row-selected 면이다.
const rowClassName =
  'flex min-h-8 w-full items-center gap-2 rounded px-3 py-0.5 text-left not-has-aria-[current=page]:not-aria-[current=page]:hover:bg-row-hover has-aria-[current=page]:bg-row-selected aria-[current=page]:bg-row-selected';

// 글자 모양은 깊이로 정해진다(Figma "문서 / NEIS 데이터 OpenAPI" 1101:113702).
// 맨 위 묶음(시작하기·OpenAPI…): label-14 text-muted. 그 아래 줄(개요·HTTP…): body-16-regular text.
// 그보다 깊은 줄(학생 데이터·급식…): label-14 text.
const textClassName = (depth: number) =>
  depth === 0
    ? 'text-label-14 text-foreground-muted'
    : depth === 1
      ? 'text-body-16-regular text-foreground'
      : 'text-label-14 text-foreground';

// 바깥 목록은 줄 사이 4, 묶음 안 목록은 왼쪽 1px line 선·안쪽 12에 줄 사이 2다(Figma "tree", "children").
const DocsNavList = ({ items, depth, parentKey, id, ...rest }: DocsNavListProps) => (
  <ul
    id={id}
    className={cn('flex flex-col', depth > 0 ? 'gap-0.5 border-l border-line pl-3' : 'gap-1')}
  >
    {items.map((item) =>
      isDocsNavGroup(item) ? (
        <DocsNavGroupItem
          key={item.label}
          group={item}
          depth={depth}
          parentKey={parentKey}
          {...rest}
        />
      ) : (
        <li key={item.href}>
          <Link
            href={item.href}
            aria-current={item.href === rest.pathname ? 'page' : undefined}
            className={cn(rowClassName, textClassName(depth))}
          >
            {item.label}
          </Link>
        </li>
      ),
    )}
  </ul>
);

// Figma "doc"(묶음): 오른쪽 끝 chevron(펼침 down, 접힘 right)은 글자색을 따른다.
// 자기 페이지가 있는 묶음(HTTP·NEIS 데이터 등)은 이름이 그 페이지로 가는 링크이고 chevron만 접고 펼친다.
// 링크 안에 버튼을 넣을 수 없어 한 줄 안에 링크와 버튼을 나란히 둔다.
// 페이지가 없는 묶음은 줄 전체가 접고 펼치는 버튼이다. 묶음 줄과 아래 목록 사이는 그 목록의 줄 간격과 같다.
const DocsNavGroupItem = ({
  group,
  depth,
  parentKey,
  isOpen,
  onToggle,
  ...rest
}: DocsNavGroupItemProps) => {
  const listId = useId();
  const key = getDocsNavGroupKey(parentKey, group.label);
  const open = isOpen(key);
  const chevron = open ? <ChevronDownIcon /> : <ChevronRightIcon />;

  return (
    <li className={cn('flex flex-col', depth > 0 ? 'gap-0.5' : 'gap-1')}>
      {group.href ? (
        <div className={cn(rowClassName, textClassName(depth), 'pr-2')}>
          <Link
            href={group.href}
            aria-current={group.href === rest.pathname ? 'page' : undefined}
            className="min-w-0 flex-1"
          >
            {group.label}
          </Link>
          <button
            type="button"
            aria-label={`${group.label} ${open ? '접기' : '펼치기'}`}
            aria-expanded={open}
            aria-controls={open ? listId : undefined}
            onClick={() => onToggle(key)}
            className="flex size-6 shrink-0 cursor-pointer items-center justify-center rounded hover:bg-hover"
          >
            {chevron}
          </button>
        </div>
      ) : (
        <button
          type="button"
          aria-expanded={open}
          aria-controls={open ? listId : undefined}
          onClick={() => onToggle(key)}
          className={cn(rowClassName, textClassName(depth), 'cursor-pointer')}
        >
          <span className="min-w-0 flex-1">{group.label}</span>
          {chevron}
        </button>
      )}
      {open && (
        <DocsNavList
          id={listId}
          items={group.children}
          depth={depth + 1}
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
            depth={0}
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
