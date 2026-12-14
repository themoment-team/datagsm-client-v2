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
      <body className="bg-background text-foreground antialiased">
        {/* 콘솔 화면의 관련 문서 칸(RelatedDocsLayout)이 저장한 폭으로 처음부터 그려지도록 폭 스크립트를 먼저 넣는다.
            셸(ShellLayout)에 두면 랜딩·카드 404에서 Link로 콘솔에 들어올 때 실행되지 않는다(클라이언트 이동으로 넣은 script는 돌지 않는다). */}
        <RelatedDocsWidthScript />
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
