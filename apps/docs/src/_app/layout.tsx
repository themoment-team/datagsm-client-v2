import { ThemeProvider } from '@datagsm/core/features/theme-toggle';
import { createSiteMetadata } from '@datagsm/core/shared/seo';
import { Toaster } from '@datagsm/core/shared/ui/toast';
import type { Metadata } from 'next';

import { TanStackProvider } from '@/_app/providers';
import { env } from '@/shared/config';
import { DocsSidebarProvider } from '@/widgets/docs-page';

import '@/_app/styles/globals.css';

// 검색 노출은 공개 사이트(docs·status·projects)만 허용한다. 미리보기 이미지는 app/opengraph-image.png다.
// 문서 화면은 라우트 파일이 문서 제목을 넘기고(getDocsMetadata) 뒤에 사이트 이름을 붙인다. 홈은 사이트 이름만 쓴다.
export const metadata: Metadata = createSiteMetadata({
  siteUrl: env.APP_DOCS_URL,
  name: 'DataGSM Docs',
  description: 'DataGSM OAuth 로그인과 OpenAPI를 연동하는 방법을 안내하는 기술 문서입니다.',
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
