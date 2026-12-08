import { ApiError } from '@datagsm/core/shared/api';

import { getOauthSession } from '@/entities/oauth-session/index.server';
import { env } from '@/shared/config';
import { ServiceUnavailableWindow } from '@/shared/ui/service-unavailable';
import { SessionExpiredNotice } from '@/widgets/auth-notice';

import { LoginInvalidPage } from './LoginInvalidPage';
import { LoginScreen } from './LoginScreen';

// 인가 서버 GET /v1/oauth/authorize가 SSO 세션이 없을 때 보내는 로그인 화면(/oauth/authorize?token=...)이다.
// 세션 정보(서비스 이름, 요청 권한, 만료 시각)는 서버에서 조회해 첫 화면에 바로 그린다.
// token 없이 들어오면 "잘못된 접근", 토큰이 없거나 만료돼 서버가 401이면 "인증 세션 만료"다.
export const OauthLoginPage = async ({ searchParams }: PageProps<'/oauth/authorize'>) => {
  const { token } = await searchParams;

  if (typeof token !== 'string' || token === '') {
    return <LoginInvalidPage clientUrl={env.APP_CLIENT_URL} />;
  }

  let session: Awaited<ReturnType<typeof getOauthSession>>;

  try {
    session = await getOauthSession(token);
  } catch (error) {
    // 없거나 만료된 토큰은 401이다. 그 밖의 실패(서버 장애 등)는 동의 화면과 같이 기술문서·서버 상태로 안내한다.
    if (error instanceof ApiError && error.status === 401) {
      return <SessionExpiredNotice />;
    }
    return <ServiceUnavailableWindow docsUrl={env.APP_DOCS_URL} statusUrl={env.APP_STATUS_URL} />;
  }

  return (
    <LoginScreen
      token={token}
      clientName={session.serviceName}
      scopes={session.scopes}
      initialRemainingSeconds={session.remainingSeconds}
    />
  );
};
