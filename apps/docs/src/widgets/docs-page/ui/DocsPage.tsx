import { useId } from 'react';

import { Panel, PanelLayout, PanelTitle } from '@datagsm/core/shared/ui/panel-layout';

import type { DocsAside } from '../model/docsAside';
import { DocsAsidePane } from './DocsAsidePane';
import { DocsBreadcrumb } from './DocsBreadcrumb';
import { DocsSidebar } from './DocsSidebar';

interface DocsPageProps {
  // 화면 제목(h1). 문서 목록의 이름과 다를 수 있어(여러 '개요') 페이지가 직접 넘긴다.
  title: string;
  // 오른쪽 칸 내용. 종류가 칸 폭을 정한다. 페이지는 폭을 고르지 않는다.
  aside: DocsAside;
  // 본문. 보통 MDX 내용이다. 글자 스타일은 mdx-components.tsx가, 줄 사이 간격은 여기서 정한다.
  children: React.ReactNode;
}

// 모든 문서 화면이 쓰는 틀이다 (Figma "05 · Prototype" 문서 화면 공통).
// 문서 목록(320) · 본문 · 오른쪽 칸. 오른쪽 칸이 예시면 본문 768 · 예시 560, 링크 목록이면 본문 1088 · 링크 240이다.
// 본문 칸: glass-fill 칠, 오른쪽 1px glass-line 선, WF/Glass 블러. 머리는 이동 경로와 제목(간격 8)이다.
// 본문 간격(Figma "Doc/*"): 첫 문단과 소제목 묶음 사이 24, 소제목과 그 아래 내용 사이 8, 같은 소제목 아래 내용끼리 8.
export const DocsPage = ({ title, aside, children }: DocsPageProps) => {
  const titleId = useId();

  return (
    <PanelLayout layout={aside.type === 'examples' ? 'docs-example' : 'docs-toc'}>
      <DocsSidebar />
      <Panel
        aria-labelledby={titleId}
        className="border-r border-glass-line bg-glass-fill backdrop-blur-glass"
        header={
          <div className="flex flex-col gap-2">
            <DocsBreadcrumb />
            <PanelTitle as="h1" id={titleId}>
              {title}
            </PanelTitle>
          </div>
        }
      >
        <div className="flex flex-col *:mt-2 *:first:mt-0 [&>h2]:mt-6 [&>h2]:first:mt-0">
          {children}
        </div>
      </Panel>
      <DocsAsidePane aside={aside} />
    </PanelLayout>
  );
};
