import type {
  EnrolledStudentRole,
  StudentListParams,
  StudentSex,
  StudentSortBy,
} from '@datagsm/core/entities/student';

export type StudentStatus = 'ENROLLED' | 'GRADUATE' | 'WITHDRAWN';

// 필터 칸의 값이다. ''는 고르지 않은 상태라 요청에서 뺀다.
export interface StudentFilters {
  name: string;
  grade: '' | '1' | '2' | '3';
  classNum: '' | '1' | '2' | '3' | '4';
  sex: '' | StudentSex;
  role: '' | EnrolledStudentRole;
  status: StudentStatus;
  sortBy: StudentSortBy;
}

export const DEFAULT_STUDENT_FILTERS: StudentFilters = {
  name: '',
  grade: '',
  classNum: '',
  sex: '',
  role: '',
  status: 'ENROLLED',
  sortBy: 'STUDENT_NUMBER',
};

// 졸업생·자퇴생은 학번이 없고 구분이 졸업생·자퇴생이라 학년·반·구분으로 거르면 늘 빈 목록이 된다.
// 그래서 재학이 아닌 상태로 바꾸면 세 값을 비우고, 화면은 세 칸을 막는다.
export const changeStudentFilters = (
  filters: StudentFilters,
  change: Partial<StudentFilters>,
): StudentFilters => {
  const next = { ...filters, ...change };

  return next.status === 'ENROLLED' ? next : { ...next, grade: '', classNum: '', role: '' };
};

// 졸업생·자퇴생은 학번과 호실이 모두 비어 있어 이 값으로 정렬하면 순서가 정해지지 않는다. 등록한 순서로 바꿔 보낸다.
const getSortBy = ({ status, sortBy }: StudentFilters): StudentSortBy =>
  status !== 'ENROLLED' && (sortBy === 'STUDENT_NUMBER' || sortBy === 'DORMITORY_ROOM')
    ? 'ID'
    : sortBy;

export const toStudentListParams = (
  filters: StudentFilters,
): Omit<StudentListParams, 'page' | 'size'> => {
  const { name, grade, classNum, sex, role, status } = filters;

  return {
    name: name.trim() || undefined,
    grade: grade ? Number(grade) : undefined,
    classNum: classNum ? Number(classNum) : undefined,
    sex: sex || undefined,
    role: status === 'ENROLLED' ? role || undefined : status,
    includeGraduates: status === 'GRADUATE' || undefined,
    includeWithdrawn: status === 'WITHDRAWN' || undefined,
    sortBy: getSortBy(filters),
  };
};
