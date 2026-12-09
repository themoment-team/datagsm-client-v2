import { createAuthRoutes } from '@datagsm/core/shared/auth/server';

import { env } from '@/shared/config';

import 'server-only';

// client만 로그인 표시 쿠키를 저장·삭제한다(shareSignedIn). docs·status·projects는 이 쿠키로 로그인 여부를 안다.
// 그 앱들의 로그아웃 버튼이 client의 /api/logout으로 보내므로 그 주소를 허용한다.
export const authRoutes = createAuthRoutes(env, {
  shareSignedIn: true,
  logoutOrigins: [env.APP_DOCS_URL, env.APP_STATUS_URL, env.APP_PROJECTS_URL],
});
