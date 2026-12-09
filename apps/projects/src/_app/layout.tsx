import { ThemeProvider } from '@datagsm/core/features/theme-toggle';
import { buildIdpLogoutUrl, requireSignedIn } from '@datagsm/core/shared/auth/server';
import { toAppUrls } from '@datagsm/core/shared/config';
import { Toaster } from '@datagsm/core/shared/ui/toast';
import {
  AppShell,
  USER_SIDEBAR_FOOTER_ITEMS,
  USER_SIDEBAR_ITEMS,
} from '@datagsm/core/widgets/app-shell';
import type { Metadata } from 'next';

import { TanStackProvider } from '@/_app/providers';
import { env } from '@/shared/config';

import '@/_app/styles/globals.css';

export const metadata: Metadata = {
  title: 'DataGSM Projects',
  description: 'DataGSM 프로젝트 애플리케이션',
};

// 로그아웃 상태의 화면이 디자인되기 전까지는 client에 로그인한 사용자에게만 보여 준다(requireSignedIn).
// 이 앱은 토큰이 없으므로 로그아웃 버튼은 SSO 세션을 끝낸 뒤 client의 /api/logout으로 보낸다. client가 토큰과
// 로그인 표시 쿠키를 지우고 client의 /로 이동시킨다.
export const RootLayout = async ({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) => {
  await requireSignedIn(env.APP_CLIENT_URL);

  return (
    <html lang="ko" suppressHydrationWarning>
      <body className="bg-background text-foreground antialiased">
        <ThemeProvider>
          <TanStackProvider>
            <AppShell
              currentApp="projects"
              appUrls={toAppUrls(env)}
              items={USER_SIDEBAR_ITEMS}
              footerItems={USER_SIDEBAR_FOOTER_ITEMS}
              idpLogoutUrl={buildIdpLogoutUrl(env)}
              logoutAction={new URL('/api/logout', env.APP_CLIENT_URL).toString()}
            >
              {children}
            </AppShell>
          </TanStackProvider>
          <Toaster />
        </ThemeProvider>
      </body>
    </html>
  );
};
