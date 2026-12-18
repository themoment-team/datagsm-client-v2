import { NotFoundPane } from '@datagsm/core/shared/ui/not-found';
import { PanelLayout } from '@datagsm/core/shared/ui/panel-layout';

import { DocsSidebar } from '@/widgets/docs-page';

// Figma "문서 / 없는 문서 (404)"(1761:46945). 문서 목록을 그대로 두고 나머지 칸 하나에 안내를 둔다.
// 다른 앱 404와 달리 이전 페이지 버튼이 없고, 문서 안에서 다시 찾도록 문서 개요로 보낸다.
export const NotFoundPage = () => (
  <PanelLayout layout="docs-single">
    <DocsSidebar />
    <NotFoundPane
      title="문서를 찾을 수 없습니다"
      description="주소가 바뀌었거나 삭제된 문서입니다. 문서 목록이나 문서 검색에서 찾으세요."
      homeLabel="문서 개요로 이동"
      homeHref="/"
      showBack={false}
    />
  </PanelLayout>
);
