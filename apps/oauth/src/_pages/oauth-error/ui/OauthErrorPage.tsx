import { InvalidAccessNotice, SessionExpiredNotice } from '@/widgets/auth-notice';

import { UnregisteredService } from './UnregisteredService';

// 인가 서버는 발급 형식(UUID)일 때만 client_id를 넘긴다. 그 밖의 값은 주소를 직접 만든 것이라 보여 주지 않는다.
// 신뢰받는 로그인 화면에 임의의 글(긴 문자열, 줄바꿈, RTL 문자)을 안내처럼 끼워 넣는 링크를 막는다.
const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

// 같은 이름의 쿼리가 여러 번 오면 첫 값만 쓴다.
const first = (value: string | string[] | undefined) => (Array.isArray(value) ? value[0] : value);

// 인가 서버가 redirect_uri로 보낼 수 없는 오류를 보내는 화면이다(/oauth/error, themoment-team/datagsm-server#503).
// error 쿼리는 주소에 직접 넣을 수도 있으므로 아는 값이 아니면 잘못된 접근으로 본다.
// - invalid_client: 등록되지 않은 서비스. 이때만 요청의 client_id가 함께 온다.
// - session_expired: 로그인 완료 단계(/v1/oauth/authorize/session) 실패. 대부분 새로고침이나 뒤로 가기다.
// - invalid_request와 그 밖의 값: 잘못된 접근
export const OauthErrorPage = async ({ searchParams }: PageProps<'/oauth/error'>) => {
  const { error, client_id: clientIdParam } = await searchParams;

  switch (first(error)) {
    case 'invalid_client': {
      const clientId = first(clientIdParam);

      return (
        <UnregisteredService
          clientId={clientId && UUID_PATTERN.test(clientId) ? clientId : undefined}
        />
      );
    }
    case 'session_expired':
      return <SessionExpiredNotice />;
    default:
      return <InvalidAccessNotice />;
  }
};
