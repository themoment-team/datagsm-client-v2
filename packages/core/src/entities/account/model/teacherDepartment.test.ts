import { expect, it } from 'vitest';

import { getTeacherDepartmentLabel } from './teacherDepartment';

it('소속 부서 값을 화면에 보일 이름으로 바꾼다', () => {
  expect(getTeacherDepartmentLabel('MEISTER')).toBe('마이스터부');
  expect(getTeacherDepartmentLabel('ADMINISTRATION')).toBe('행정실');
});
