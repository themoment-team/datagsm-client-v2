import { accountQueries } from '@datagsm/core/entities/account';
import { getQueryClient } from '@datagsm/core/shared/api';
import { buildIdpLogoutUrl } from '@datagsm/core/shared/auth/server';
import { dehydrate, HydrationBoundary, noop } from '@tanstack/react-query';

import { AdminGuard } from '@/_app/admin-guard';
import { ShellLayout } from '@/_app/shell-layout';
import { get } from '@/shared/api/index.server';
import { env } from '@/shared/config';

// app/(shell) 아래 관리자 화면의 레이아웃이다. 관리자 권한이 없으면 사이드바까지 숨기고 안내만 보여 준다.
// 계정을 서버에서 미리 받아, 권한이 없는 계정에 사이드바가 잠깐 보이거나 관리자에게 빈 화면이 보이지 않게 한다.
// 서버에서 실패하면 넘기지 않고 브라우저가 다시 조회한다(401이면 로그인으로 이동).
export const ProtectedLayout = async ({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) => {
  const queryClient = getQueryClient();

  // 다시 시도하는 동안 첫 화면이 비어 있으므로 서버에서는 한 번만 시도한다. 재시도는 브라우저가 한다.
  await queryClient.query({ ...accountQueries.my(get), retry: false }).catch(noop);

  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      <AdminGuard idpLogoutUrl={buildIdpLogoutUrl(env)} statusUrl={env.APP_STATUS_URL}>
        <ShellLayout>{children}</ShellLayout>
      </AdminGuard>
    </HydrationBoundary>
  );
};
