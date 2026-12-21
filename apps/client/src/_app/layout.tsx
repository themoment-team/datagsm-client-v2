import { ThemeProvider } from '@datagsm/core/features/theme-toggle';
import { createSiteMetadata } from '@datagsm/core/shared/seo';
import { Toaster } from '@datagsm/core/shared/ui/toast';
import { RelatedDocsWidthScript } from '@datagsm/core/widgets/related-docs';
import type { Metadata } from 'next';

import { TanStackProvider } from '@/_app/providers';
import { env } from '@/shared/config';

import '@/_app/styles/globals.css';

// 검색 노출은 공개 사이트(docs·status·projects)와 이 앱의 랜딩(/, _pages/home의 metadata)만 허용한다. 미리보기 이미지는 app/opengraph-image.png다.
export const metadata: Metadata = createSiteMetadata({
  siteUrl: env.APP_CLIENT_URL,
  name: 'DataGSM',
  description: '광주소프트웨어마이스터고등학교의 OAuth 로그인과 OpenAPI 서비스입니다.',
  indexable: false,
});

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
