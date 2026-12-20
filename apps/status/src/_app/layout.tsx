import { ThemeProvider } from '@datagsm/core/features/theme-toggle';
import { createSiteMetadata } from '@datagsm/core/shared/seo';
import { Toaster } from '@datagsm/core/shared/ui/toast';
import type { Metadata } from 'next';

import { TanStackProvider } from '@/_app/providers';
import { env } from '@/shared/config';

import '@/_app/styles/globals.css';

// 검색 노출은 공개 사이트(docs·status·projects)만 허용한다. 미리보기 이미지는 app/opengraph-image.png다.
export const metadata: Metadata = createSiteMetadata({
  siteUrl: env.APP_STATUS_URL,
  name: 'DataGSM Status',
  description: 'DataGSM 서버가 정상인지와 응답 속도를 확인할 수 있습니다.',
  indexable: true,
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
