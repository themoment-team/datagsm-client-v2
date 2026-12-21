import { ThemeProvider } from '@datagsm/core/features/theme-toggle';
import { Toaster } from '@datagsm/core/shared/ui/toast';
import { RelatedDocsWidthScript } from '@datagsm/core/widgets/related-docs';
import type { Metadata } from 'next';

import { TanStackProvider } from '@/_app/providers';

import '@/_app/styles/globals.css';

export const metadata: Metadata = {
  title: 'DataGSM Client',
  description: 'DataGSM 클라이언트 애플리케이션',
};

export const RootLayout = ({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) => {
  return (
    <html lang="ko" suppressHydrationWarning>
      {/* 관련 문서 칸(RelatedDocsLayout)의 저장한 폭을 그리기 전에 <html>에 옮긴다. 셸 밖(랜딩, 카드 404)에서
          Link로 콘솔에 들어와도 실행되도록 셸 레이아웃이 아니라 여기에 둔다. */}
      <head>
        <RelatedDocsWidthScript />
      </head>
      <body className="bg-background text-foreground antialiased">
        <ThemeProvider>
          {/* 사이드바와 공통 배경은 app/(shell)의 ShellLayout이 깐다. 랜딩(/)은 그 밖에 있어 둘 다 없다.
              오류·404 화면도 사이드바가 남도록 (shell)/error.tsx와 루트 not-found.tsx가 ShellLayout을 쓴다. */}
          <TanStackProvider>{children}</TanStackProvider>
          <Toaster />
        </ThemeProvider>
      </body>
    </html>
  );
};
