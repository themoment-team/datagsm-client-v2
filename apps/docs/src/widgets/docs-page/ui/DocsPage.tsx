import { Suspense, useId } from 'react';

import { DocBreadcrumb, DocContent, type DocPath, DOCS } from '@datagsm/core/entities/doc';
import { Panel, PanelLayout, PanelTitle } from '@datagsm/core/shared/ui/panel-layout';

import type { DocsAside } from '../model/docsAside';
import { DocsAsidePane } from './DocsAsidePane';
import { DocsSidebar } from './DocsSidebar';

interface DocsPageProps {
  // 문서 경로. 제목(h1)과 본문은 core 문서 목록(DOCS)에서, 이동 경로는 문서 목록(DOCS_NAV)에서 찾는다.
  // 본문은 관련 문서 칸(core widgets/related-docs)과 함께 쓴다.
  path: DocPath;
  // 오른쪽 칸 내용. 종류가 칸 폭을 정한다. 페이지는 폭을 고르지 않는다.
  aside: DocsAside;
}

// 모든 문서 화면이 쓰는 틀이다 (Figma "05 · Prototype" 문서 화면 공통).
// 문서 목록(320) · 본문 · 오른쪽 칸. 오른쪽 칸이 예시면 본문 768 · 예시 560, 링크 목록이면 본문 1088 · 링크 240이다.
// 본문 칸: glass-fill 칠, 오른쪽 1px glass-line 선, WF/Glass 블러. 머리는 이동 경로와 제목(간격 8)이다.
// 본문 모양과 간격은 core DocContent가 정한다. 본문은 서버에서 먼저 그려 HTML에 들어가므로 Suspense 대체 화면은 비워 둔다.
export const DocsPage = ({ path, aside }: DocsPageProps) => {
  const titleId = useId();

  return (
    <PanelLayout layout={aside.type === 'examples' ? 'docs-example' : 'docs-toc'}>
      <DocsSidebar />
      <Panel
        aria-labelledby={titleId}
        className="border-r border-glass-line bg-glass-fill backdrop-blur-glass"
        header={
          <div className="flex flex-col gap-2">
            <DocBreadcrumb path={path} />
            <PanelTitle as="h1" id={titleId}>
              {DOCS[path].title}
            </PanelTitle>
          </div>
        }
      >
        <Suspense>
          <DocContent path={path} />
        </Suspense>
      </Panel>
      <DocsAsidePane aside={aside} />
    </PanelLayout>
  );
};
