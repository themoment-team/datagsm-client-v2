import { ApiError } from '@datagsm/core/shared/api';

import { getOauthSession } from '../api/getOauthSession';
import { LoginExpiredPage } from './LoginExpiredPage';
import { LoginScreen } from './LoginScreen';

// 인가 서버 GET /v1/oauth/authorize가 SSO 세션이 없을 때 보내는 로그인 화면(/oauth/authorize?token=...)이다.
// 세션 정보(서비스 이름, 요청 권한, 만료 시각)는 서버에서 조회해 첫 화면에 바로 그린다.
export const OauthLoginPage = async ({ searchParams }: PageProps<'/oauth/authorize'>) => {
  const { token } = await searchParams;

  if (typeof token !== 'string' || token === '') {
    return <LoginExpiredPage />;
  }

  let session: Awaited<ReturnType<typeof getOauthSession>>;

  try {
    session = await getOauthSession(token);
  } catch (error) {
    // 없거나 만료된 토큰은 401이다. 그 밖의 실패(서버 장애 등)는 오류 화면에 맡긴다.
    if (error instanceof ApiError && error.status === 401) {
      return <LoginExpiredPage />;
    }
    throw error;
  }

  return (
    <LoginScreen
      token={token}
      clientName={session.serviceName}
      scopes={session.requestedScopes.map(({ scope, description }) => ({
        id: scope,
        label: description,
      }))}
      initialRemainingSeconds={session.remainingSeconds}
    />
  );
};
