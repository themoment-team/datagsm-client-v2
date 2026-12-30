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

// 문서들이 함께 쓰는 값이다. 문서 내용을 바꾸면 시행일도 바꾼다.
export const OPERATOR = '더모먼트팀 DataGSM 운영팀';
export const CONTACT_EMAIL = 'gsmthemoment@gmail.com';
export const EFFECTIVE_DATE = '2026년 12월 29일';
