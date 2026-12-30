import { ThemeProvider } from '@datagsm/core/features/theme-toggle';
import { createSiteMetadata } from '@datagsm/core/shared/seo';
import { Toaster } from '@datagsm/core/shared/ui/toast';
import type { Metadata } from 'next';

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
          {/* 사이드바는 app/(shell)의 ProtectedLayout이 권한을 확인한 뒤 깐다.
              404는 권한과 상관없이 사이드바가 남도록 app/not-found.tsx가 ShellLayout을 직접 쓴다. */}
          <TanStackProvider>{children}</TanStackProvider>
          <Toaster />
        </ThemeProvider>
      </body>
    </html>
  );
};
