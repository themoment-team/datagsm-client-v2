import { ThemeProvider } from '@datagsm/core/features/theme-toggle';
import { Toaster } from '@datagsm/core/shared/ui/toast';
import type { Metadata } from 'next';

import { TanStackProvider } from '@/_app/providers';

import '@/_app/styles/globals.css';

export const metadata: Metadata = {
  title: 'DataGSM Projects',
  description: 'DataGSM 프로젝트 애플리케이션',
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
            {/* 로그인 없이 보는 공개 사이트라 사이드바(AppShell)가 없다. 콘솔 화면은 client 앱에 있다.
                페이지는 이 틀의 높이를 flex-1로 채운다. */}
            <div className="flex min-h-dvh flex-col">{children}</div>
          </TanStackProvider>
          <Toaster />
        </ThemeProvider>
      </body>
    </html>
  );
};
