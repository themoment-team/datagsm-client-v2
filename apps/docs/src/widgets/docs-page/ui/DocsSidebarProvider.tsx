'use client';

import { DocsSidebarStateContext, useDocsSidebarState } from '../model/useDocsSidebarState';

// 문서 목록(DocsSidebar)의 펼친 묶음과 검색어를 페이지 밖에 둔다. 문서 앱 루트 레이아웃이 감싼다.
// 문서 목록은 페이지마다 그려져 문서 사이를 옮기면 새로 만들어진다. 상태를 레이아웃에 두어 직접 펼친 묶음과 검색어를 남긴다.
export const DocsSidebarProvider = ({ children }: { children: React.ReactNode }) => (
  <DocsSidebarStateContext value={useDocsSidebarState()}>{children}</DocsSidebarStateContext>
);
