import { useId } from 'react';

import { DocBody, DocBreadcrumb, type DocPath, DOCS } from '@datagsm/core/entities/doc';
import { Panel, PanelLayout, PanelTitle } from '@datagsm/core/shared/ui/panel-layout';

import type { DocsAside } from '../model/docsAside';
import { DocsAsidePane } from './DocsAsidePane';
import { DocsPager } from './DocsPager';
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
// 본문 칸은 main이라 보조기기가 문서 목록을 건너뛰고 본문으로 바로 갈 수 있다.
// 본문 모양과 간격은 core DocBody가 정한다. 본문은 서버 컴포넌트로 그려 MDX가 브라우저 JS에 들어가지 않는다.
// 본문 끝(간격 48)에 이전·다음 문서 링크(DocsPager)를 둔다. 본문과 함께 스크롤된다.
export const DocsPage = ({ path, aside }: DocsPageProps) => {
  const titleId = useId();

  return (
    <PanelLayout layout={aside.type === 'examples' ? 'docs-example' : 'docs-toc'}>
      <DocsSidebar />
      <Panel
        as="main"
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
        <div className="flex flex-col gap-12">
          <DocBody path={path} />
          <DocsPager path={path} />
        </div>
      </Panel>
      <DocsAsidePane aside={aside} />
    </PanelLayout>
  );
};
