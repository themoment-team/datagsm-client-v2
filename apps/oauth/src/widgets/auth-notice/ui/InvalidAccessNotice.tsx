import { AuthWindow } from '@/shared/ui/auth-window';

// Figma DataGSMv2 "WF/OAuth modal" State=Invalid("케이스 / SSO 동의 · 잘못된 접근", 1040:28170)다. 제목과 본문만 있다.
// 동의 화면의 요청이 잘못됐을 때와, 인가 서버가 잘못된 인가 요청을 /oauth/error로 보냈을 때 쓴다.
export const InvalidAccessNotice = () => (
  <AuthWindow
    title="잘못된 접근입니다"
    description={
      <>
        잘못되었거나 만료된 접근입니다.
        <br />
        서비스에서 다시 로그인하세요.
      </>
    }
  />
);
