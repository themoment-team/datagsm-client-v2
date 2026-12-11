// Figma DataGSMv2 "Flow 9 · 4. 개인정보 처리방침"(Modal/개인정보 처리방침)의 전문이다.
export const PRIVACY_POLICY = [
  {
    title: '1. 수집하는 개인정보',
    body: 'DataGSM은 서비스에 꼭 필요한 정보만 수집합니다. 필수 정보는 학교 이메일(gsm.hs.kr)과 비밀번호입니다.',
  },
  { title: '2. 수집 방법', body: '회원가입 때 이용자가 직접 이메일과 비밀번호를 입력합니다.' },
  { title: '3. 사용 목적', body: '통합 로그인(OAuth)과 학교 데이터 OpenAPI 제공에만 사용합니다.' },
  { title: '4. 보유 기간', body: '재학 중에는 서비스 제공을 위해 보관합니다.' },
  { title: '5. 제3자 제공', body: '원칙적으로 외부에 제공하지 않습니다.' },
] as const;
