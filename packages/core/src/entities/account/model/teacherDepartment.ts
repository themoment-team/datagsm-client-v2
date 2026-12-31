// 선생님 소속 부서. 서버 TeacherDepartment enum과 같은 값이고 이름은 서버가 정한 표시 이름이다.
export const TEACHER_DEPARTMENTS = [
  { value: 'MEISTER', label: '마이스터부' },
  { value: 'DORMITORY', label: '사감선생님' },
  { value: 'GRADE', label: '학년부' },
  { value: 'ACADEMIC_AFFAIRS', label: '교무부' },
  { value: 'PROFESSIONAL_EDUCATION', label: '전문교육부' },
  { value: 'EMPLOYMENT_CAREER', label: '취업진로부' },
  { value: 'ADMINISTRATION', label: '행정실' },
] as const;

export type TeacherDepartment = (typeof TEACHER_DEPARTMENTS)[number]['value'];

export const getTeacherDepartmentLabel = (department: TeacherDepartment) =>
  TEACHER_DEPARTMENTS.find(({ value }) => value === department)?.label ?? department;
