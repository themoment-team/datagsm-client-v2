'use client';

import { Suspense } from 'react';

import { Skeleton } from '@datagsm/core/shared/ui/skeleton';

import { type DocPath, DOCS } from '../config/docs';
import type { DocLinkOptions } from './DocAnchor';
import { DocBreadcrumb } from './DocBreadcrumb';
import { DocContent } from './DocContent';
import { DocErrorBoundary } from './DocErrorBoundary';

interface DocViewProps {
  path: DocPath;
  // 강조할 절의 소제목. 칸을 그 절로 내린다.
  section?: string;
  // 본문의 문서 링크를 지금 앱의 문서 경로로 바꾸고, 문서 링크를 누르면 부른다(DocAnchor).
  links: DocLinkOptions;
}

// Figma "WF/Help panel" 슬롯 문서(1089:107750 title block, 1089:107758 doc)를 옮겼다. 관련 문서 칸의 본문이다.
// 문서 경로와 문서 제목(간격 8) 아래에 본문을 둔다(간격 24). 제목은 title-24다.
// 본문을 불러오지 못하면 칸 안에서만 오류를 보여 준다(DocErrorBoundary). 문서가 바뀌면 오류 상태도 새로 시작한다.
export const DocView = ({ path, section, links }: DocViewProps) => (
  <div className="flex flex-col gap-6">
    <div className="flex flex-col gap-2">
      <DocBreadcrumb path={path} />
      <h2 className="text-title-24 text-foreground">{DOCS[path].title}</h2>
    </div>
    <DocErrorBoundary key={path}>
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
    </DocErrorBoundary>
  </div>
);
