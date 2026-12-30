export interface AgreementSection {
  title: string;
  body?: string;
  items?: readonly string[];
}

// 회원가입에서 '전문 보기'로 띄우는 문서(약관, 동의서, 처리방침) 한 편이다.
export interface AgreementDocument {
  title: string;
  sections: readonly AgreementSection[];
}

// 문서들이 함께 쓰는 값이다.
export const OPERATOR = '더모먼트팀 DataGSM 운영팀';
export const CONTACT_EMAIL = 'gsmthemoment@gmail.com';
// 이용약관과 처리방침에 그대로 나온다. 배포하기 전에 실제 배포일로 바꾸고, 문서 내용을 바꿀 때도 함께 바꾼다.
export const EFFECTIVE_DATE = '2026년 12월 29일';
