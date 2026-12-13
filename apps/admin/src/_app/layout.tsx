import { ThemeProvider } from '@datagsm/core/features/theme-toggle';
import { buildIdpLogoutUrl } from '@datagsm/core/shared/auth/server';
import { Toaster } from '@datagsm/core/shared/ui/toast';
import { AppShell } from '@datagsm/core/widgets/app-shell';
import type { Metadata } from 'next';

import { ADMIN_SIDEBAR_FOOTER_ITEMS, ADMIN_SIDEBAR_ITEMS } from '@/_app/config';
import { TanStackProvider } from '@/_app/providers';
import { env } from '@/shared/config';

import '@/_app/styles/globals.css';

export const metadata: Metadata = {
  title: 'DataGSM Admin',
  description: 'DataGSM 관리자 애플리케이션',
};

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
