import { Panel, PanelLayout, PanelTitle } from '@datagsm/core/shared/ui/panel-layout';

import { DocsSidebar } from './DocsSidebar';

const TITLE_ID = 'home-title';

// 문서 '개요' 화면이다. 왼쪽 문서 목록만 Figma대로 그렸고, 본문과 오른쪽 목차는 문서를 옮길 때 채운다.
export const HomePage = () => (
  <PanelLayout layout="docs-toc">
    <DocsSidebar />
    <Panel
      aria-labelledby={TITLE_ID}
      header={
        <PanelTitle as="h1" id={TITLE_ID}>
          DataGSM Docs
        </PanelTitle>
      }
    >
      {null}
    </Panel>
  </PanelLayout>
);
