'use client';

import { Suspense, useEffect, useRef } from 'react';

import { Skeleton } from '@datagsm/core/shared/ui/skeleton';

import { type DocPath, DOCS } from '../config/docs';
import type { DocLinkOptions } from './DocAnchor';
import { DocBreadcrumb } from './DocBreadcrumb';
import { DocContent } from './DocContent';

interface DocViewProps {
  path: DocPath;
  // 강조할 절의 소제목. 그 앞 내용은 숨긴다.
  section?: string;
  // 본문 링크를 문서 사이트 주소로 바꾸고, 문서 링크를 누르면 부른다(DocAnchor).
  links?: DocLinkOptions;
}

// 스크롤되는 가장 가까운 조상을 맨 위로 올린다. 가로 스크롤(좁은 화면의 본문)은 건드리지 않으려고
// scrollIntoView 대신 세로로 스크롤되는 상자만 찾는다.
const scrollAncestorToTop = (element: HTMLElement | null) => {
  for (let node = element?.parentElement; node; node = node.parentElement) {
    const { overflowY } = getComputedStyle(node);
    if ((overflowY === 'auto' || overflowY === 'scroll') && node.scrollHeight > node.clientHeight) {
      node.scrollTop = 0;
      return;
    }
  }
};

// Figma "WF/Help panel" 슬롯 문서(1089:107750 title block, 1089:107758 doc)를 옮겼다. 관련 문서 칸의 본문이다.
// 문서 경로와 문서 제목(간격 8) 아래에 본문을 둔다(간격 24). 제목은 title-24다.
// 다른 문서나 절로 바뀌면 칸 스크롤을 맨 위로 올려, 강조한 절이 제목 바로 아래에 보이게 한다.
export const DocView = ({ path, section, links }: DocViewProps) => {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scrollAncestorToTop(ref.current);
  }, [path, section]);

  return (
    <div ref={ref} className="flex flex-col gap-6">
      <div className="flex flex-col gap-2">
        <DocBreadcrumb path={path} />
        <h2 className="text-title-24 text-foreground">{DOCS[path].title}</h2>
      </div>
      <Suspense
        fallback={
          <div aria-busy="true" aria-label="문서를 불러오는 중" className="flex flex-col gap-2">
            <Skeleton className="h-5 w-full" />
            <Skeleton className="h-5 w-full" />
            <Skeleton className="h-5 w-2/3" />
          </div>
        }
      >
        <DocContent path={path} section={section} links={links} />
      </Suspense>
    </div>
  );
};
