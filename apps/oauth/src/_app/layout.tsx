import { ThemeProvider } from '@datagsm/core/features/theme-toggle';
import { createSiteMetadata } from '@datagsm/core/shared/seo';
import { IridescenceBackground } from '@datagsm/core/shared/ui/iridescence-background';
import { Toaster } from '@datagsm/core/shared/ui/toast';
import type { Metadata } from 'next';

import { TanStackProvider } from '@/_app/providers';
import { env } from '@/shared/config';

import '@/_app/styles/globals.css';

// 검색 노출은 공개 사이트(docs·status·projects)만 허용한다. 미리보기 이미지는 app/opengraph-image.png다.
export const metadata: Metadata = createSiteMetadata({
  siteUrl: env.APP_OAUTH_URL,
  name: 'DataGSM 계정',
  description: 'DataGSM 계정으로 로그인하고 연결된 서비스를 이용합니다.',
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
          {/* oauth는 AppShell을 쓰지 않아 공통 배경을 여기서 깐다. */}
          <IridescenceBackground />
          <TanStackProvider>{children}</TanStackProvider>
          <Toaster />
        </ThemeProvider>
      </body>
    </html>
  );
};
