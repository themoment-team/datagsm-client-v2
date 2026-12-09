import { env } from '@/shared/config';

import { SignUpScreen } from './SignUpScreen';

// 로그인 화면의 '회원가입'(/signup)과 '선생님으로 가입하기'(/signup/teacher)다. 로그인 없이 연다.
// 완료 화면에서 창을 닫지 못하면 보낼 DataGSM 주소는 서버 환경 변수라 여기서 읽어 넘긴다.
export const StudentSignUpPage = () => (
  <SignUpScreen objectType="STUDENT" clientUrl={env.APP_CLIENT_URL} />
);

export const TeacherSignUpPage = () => (
  <SignUpScreen objectType="TEACHER" clientUrl={env.APP_CLIENT_URL} />
);
