import { buildIdpLogoutUrl } from '@datagsm/core/shared/auth/server';
import { toAppUrls } from '@datagsm/core/shared/config';
import {
  AppShell,
  USER_SIDEBAR_FOOTER_ITEMS,
  USER_SIDEBAR_ITEMS,
} from '@datagsm/core/widgets/app-shell';
import { RelatedDocsWidthScript } from '@datagsm/core/widgets/related-docs';

import { env } from '@/shared/config';

// 랜딩(/)을 뺀 모든 화면의 레이아웃이다. app/(shell) 아래의 라우트만 사이드바와 공통 배경을 쓴다.
// 콘솔 화면의 관련 문서 칸(RelatedDocsLayout)이 저장한 폭으로 처음부터 그려지도록 폭 스크립트를 먼저 넣는다.
export const ShellLayout = ({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) => (
  <>
    <RelatedDocsWidthScript />
    <AppShell
      currentApp="client"
      appUrls={toAppUrls(env)}
      items={USER_SIDEBAR_ITEMS}
      footerItems={USER_SIDEBAR_FOOTER_ITEMS}
      idpLogoutUrl={buildIdpLogoutUrl(env)}
    >
      {children}
    </AppShell>
  </>
);
