import { ThemeProvider } from '@datagsm/core/features/theme-toggle';
import { buildIdpLogoutUrl } from '@datagsm/core/shared/auth/server';
import { createSiteMetadata } from '@datagsm/core/shared/seo';
import { Toaster } from '@datagsm/core/shared/ui/toast';
import { AppShell } from '@datagsm/core/widgets/app-shell';
import type { Metadata } from 'next';

import { ADMIN_SIDEBAR_FOOTER_ITEMS, ADMIN_SIDEBAR_ITEMS } from '@/_app/config';
import { TanStackProvider } from '@/_app/providers';
import { env } from '@/shared/config';

import '@/_app/styles/globals.css';

// 검색 노출은 공개 사이트(docs·status·projects)만 허용한다. 미리보기 이미지는 app/opengraph-image.png다.
export const metadata: Metadata = createSiteMetadata({
  siteUrl: env.APP_ADMIN_URL,
  name: 'DataGSM Admin',
  description: 'DataGSM 서비스를 관리하는 관리자 콘솔입니다.',
  indexable: false,
});

export const RootLayout = ({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) => {
  return (
    <html lang="ko" suppressHydrationWarning>
      <body className="bg-background text-foreground antialiased">
        <ThemeProvider>
          <TanStackProvider>
            <AppShell
              items={ADMIN_SIDEBAR_ITEMS}
              footerItems={ADMIN_SIDEBAR_FOOTER_ITEMS}
              badge="관리자"
              idpLogoutUrl={buildIdpLogoutUrl(env)}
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
