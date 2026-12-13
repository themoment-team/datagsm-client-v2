import { ThemeProvider } from '@datagsm/core/features/theme-toggle';
import { Toaster } from '@datagsm/core/shared/ui/toast';
import type { Metadata } from 'next';

import { TanStackProvider } from '@/_app/providers';
import { DocsSidebarProvider } from '@/widgets/docs-page';

import '@/_app/styles/globals.css';

export const metadata: Metadata = {
  title: 'DataGSM Docs',
  description: 'DataGSM 기술 문서',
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
                페이지는 이 틀의 높이를 flex-1로 채운다.
                문서 목록의 펼친 묶음과 검색어가 문서 사이를 옮겨도 남도록 DocsSidebarProvider를 레이아웃에 둔다. */}
            <div className="flex min-h-dvh flex-col">
              <DocsSidebarProvider>{children}</DocsSidebarProvider>
            </div>
          </TanStackProvider>
          <Toaster />
        </ThemeProvider>
      </body>
    </html>
  );
};
