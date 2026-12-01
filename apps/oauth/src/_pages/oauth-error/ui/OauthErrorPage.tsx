import { InvalidAccessNotice, SessionExpiredNotice } from '@/widgets/auth-notice';

import { UnregisteredService } from './UnregisteredService';

interface OauthErrorPageProps {
  // 인가 서버가 붙인 error 쿼리. 주소에 직접 넣을 수도 있으므로 아는 값이 아니면 잘못된 접근으로 본다.
  error?: string;
  // error=invalid_client일 때만 오는 요청의 client_id.
  clientId?: string;
}

// 인가 서버가 redirect_uri로 보낼 수 없는 오류를 보내는 화면이다(/oauth/error, themoment-team/datagsm-server#503).
// - invalid_client: 등록되지 않은 서비스
// - session_expired: 로그인 완료 단계(/v1/oauth/authorize/session) 실패. 대부분 새로고침이나 뒤로 가기다.
// - invalid_request와 그 밖의 값: 잘못된 접근
export const OauthErrorPage = ({ error, clientId }: OauthErrorPageProps) => {
  switch (error) {
    case 'invalid_client':
      return <UnregisteredService clientId={clientId} />;
    case 'session_expired':
      return <SessionExpiredNotice />;
    default:
      return <InvalidAccessNotice />;
  }
};
