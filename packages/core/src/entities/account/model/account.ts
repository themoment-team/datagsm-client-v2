import type { TeacherDepartment } from './teacherDepartment';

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

export type AccountObjectType = 'STUDENT' | 'TEACHER';

// PENDING은 가입을 신청하고 승인을 기다리는 선생님 계정이다. 승인되기 전에는 로그인할 수 없다.
export type AccountStatus = 'PENDING' | 'ACTIVE';

// 계정에 연결된 선생님 정보(서버 TeacherResDto)다.
export interface AccountTeacher {
  id: number;
  name: string;
  department: TeacherDepartment;
  description: string | null;
}

// GET /v1/accounts의 계정 하나(서버 AccountResDto)다. 서버는 학생 정보 등도 함께 주지만 쓰는 값만 적는다.
export interface Account {
  id: number;
  email: string;
  role: AccountRole;
  status: AccountStatus;
  objectType: AccountObjectType | null;
  teacher: AccountTeacher | null;
  // 가입(신청)한 때. 시간대 표시 없는 한국 시각이다('2026-08-02T09:00:00').
  createdAt: string | null;
}

export interface AccountList {
  totalPages: number;
  totalElements: number;
  accounts: Account[];
}

export type AccountSortBy = 'ID' | 'EMAIL' | 'ROLE' | 'CREATED_AT';

export interface AccountListParams {
  // 0부터 센다.
  page: number;
  size: number;
  // 서버는 정렬 값이 없으면 순서를 정하지 않아 쪽을 넘길 때 계정이 겹치거나 빠진다. 그래서 꼭 받는다.
  sortBy: AccountSortBy;
  email?: string;
  role?: AccountRole;
  objectType?: AccountObjectType;
  status?: AccountStatus;
}
