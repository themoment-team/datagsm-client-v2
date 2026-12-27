import { buildIdpLogoutUrl } from '@datagsm/core/shared/auth/server';
import { AppShell } from '@datagsm/core/widgets/app-shell';

import { ADMIN_SIDEBAR_FOOTER_ITEMS, ADMIN_SIDEBAR_ITEMS } from '@/_app/config';
import { env } from '@/shared/config';

// 사이드바와 공통 배경이다. 관리자 화면(ProtectedLayout)과, 로그인 없이도 열리는 404 화면이 함께 쓴다.
export const ShellLayout = ({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) => (
  <AppShell
    items={ADMIN_SIDEBAR_ITEMS}
    footerItems={ADMIN_SIDEBAR_FOOTER_ITEMS}
    badge="관리자"
    idpLogoutUrl={buildIdpLogoutUrl(env)}
  >
    {children}
  </AppShell>
);
