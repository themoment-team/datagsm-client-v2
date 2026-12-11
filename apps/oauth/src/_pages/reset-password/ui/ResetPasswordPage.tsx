import { env } from '@/shared/config';

import { ResetPasswordScreen } from './ResetPasswordScreen';

// 로그인 화면의 '비밀번호 찾기'(/reset-password)다. 로그인 없이 연다.
// 창을 닫지 못하면 보낼 DataGSM 주소는 서버 환경 변수라 여기서 읽어 넘긴다.
export const ResetPasswordPage = () => <ResetPasswordScreen clientUrl={env.APP_CLIENT_URL} />;
