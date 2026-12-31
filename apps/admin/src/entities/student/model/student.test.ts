import { expect, it } from 'vitest';

import { getMajorByClassNum, isEnrolledRole } from './student';

it('서버와 같은 기준으로 반에서 학과를 정한다', () => {
  expect([1, 2, 3, 4, 5].map(getMajorByClassNum)).toEqual([
    'SW_DEVELOPMENT',
    'SW_DEVELOPMENT',
    'SMART_IOT',
    'AI',
    null,
  ]);
});

it('졸업생과 자퇴생은 재학생이 아니다', () => {
  expect(isEnrolledRole('DORMITORY_MANAGER')).toBe(true);
  expect(isEnrolledRole('GRADUATE')).toBe(false);
  expect(isEnrolledRole('WITHDRAWN')).toBe(false);
});
