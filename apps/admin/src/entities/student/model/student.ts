export type StudentSex = 'MAN' | 'WOMAN';

export type StudentMajor = 'SW_DEVELOPMENT' | 'SMART_IOT' | 'AI';

// 재학생의 구분이다. 졸업생·자퇴생도 서버에서는 같은 role 값으로 다룬다.
export type EnrolledStudentRole = 'GENERAL_STUDENT' | 'STUDENT_COUNCIL' | 'DORMITORY_MANAGER';

export type StudentRole = EnrolledStudentRole | 'GRADUATE' | 'WITHDRAWN';

// 학생에 딸려 오는 동아리 요약(서버 ClubSummaryDto). 화면은 이름과 id만 쓴다.
export interface StudentClub {
  id: number;
  name: string;
}

// GET /v1/students의 학생 하나(서버 StudentResDto)다.
// 졸업생·자퇴생과 컬럼을 초기화한 학생은 학번·호실·동아리가 null이다.
export interface Student {
  id: number;
  name: string;
  sex: StudentSex;
  email: string;
  grade: number | null;
  classNum: number | null;
  number: number | null;
  // 학년·반·번호를 이은 네 자리 학번(2107).
  studentNumber: number | null;
  major: StudentMajor | null;
  specialty: string | null;
  role: StudentRole;
  dormitoryFloor: number | null;
  dormitoryRoom: number | null;
  majorClub: StudentClub | null;
  autonomousClub: StudentClub | null;
  githubId: string | null;
  githubUrl: string | null;
}

export interface StudentList {
  totalPages: number;
  totalElements: number;
  students: Student[];
}

export type StudentSortBy = 'ID' | 'NAME' | 'EMAIL' | 'STUDENT_NUMBER' | 'DORMITORY_ROOM';

// 서버는 졸업생·자퇴생을 기본으로 뺀다. 졸업생은 role과 includeGraduates, 자퇴생은 role과 includeWithdrawn을 함께 보내야 나온다.
export interface StudentListParams {
  // 0부터 센다.
  page: number;
  size: number;
  // 서버는 정렬 값이 없으면 순서를 정하지 않아 쪽을 넘길 때 학생이 겹치거나 빠진다. 그래서 꼭 받는다.
  sortBy: StudentSortBy;
  // 정확히 일치하는 학생 하나만 찾는다.
  studentId?: number;
  name?: string;
  grade?: number;
  classNum?: number;
  sex?: StudentSex;
  role?: StudentRole;
  includeGraduates?: boolean;
  includeWithdrawn?: boolean;
}

// 화면에 보일 이름이다(Figma 학생 관리 1089:51368).
export const STUDENT_SEX_LABEL: Record<StudentSex, string> = { MAN: '남', WOMAN: '여' };

export const STUDENT_MAJOR_LABEL: Record<StudentMajor, string> = {
  SW_DEVELOPMENT: '소프트웨어개발과',
  SMART_IOT: '스마트IoT과',
  AI: '인공지능과',
};

export const STUDENT_ROLE_LABEL: Record<StudentRole, string> = {
  GENERAL_STUDENT: '일반학생',
  STUDENT_COUNCIL: '학생회',
  DORMITORY_MANAGER: '자치위원',
  GRADUATE: '졸업생',
  WITHDRAWN: '자퇴생',
};

export const isEnrolledRole = (role: StudentRole): role is EnrolledStudentRole =>
  role !== 'GRADUATE' && role !== 'WITHDRAWN';

// 학과는 서버가 반으로 정한다(서버 Major.fromClassNum). 요청에는 학과가 없고 화면에 보여 주기만 한다.
export const getMajorByClassNum = (classNum: number): StudentMajor | null => {
  if (classNum === 1 || classNum === 2) return 'SW_DEVELOPMENT';
  if (classNum === 3) return 'SMART_IOT';
  if (classNum === 4) return 'AI';

  return null;
};
