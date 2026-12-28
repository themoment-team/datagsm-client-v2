export type AccountRole = 'ROOT' | 'ADMIN' | 'USER';

// GET /v1/accounts/my의 data다. 서버는 학생·선생님 정보, 동아리, 프로젝트도 함께 주지만 쓰는 값만 적는다.
// 화면에서 더 필요해지면 서버 AccountInfoResDto를 보고 여기와 accountQueries.my의 queryFn에 더한다.
export interface MyAccount {
  id: number;
  email: string;
  role: AccountRole;
}

// 관리자 화면과 관리자 API를 쓸 수 있는 역할이다.
export const isAdminRole = (role: AccountRole) => role === 'ADMIN' || role === 'ROOT';
