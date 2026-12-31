import { expect, it } from 'vitest';

import {
  changeStudentFilters,
  DEFAULT_STUDENT_FILTERS,
  toStudentListParams,
} from './studentFilters';

it('고르지 않은 필터는 빼고 학번순으로 요청한다', () => {
  expect(toStudentListParams(DEFAULT_STUDENT_FILTERS)).toEqual({ sortBy: 'STUDENT_NUMBER' });
});

it('고른 필터를 서버 값으로 바꾸고 검색어의 앞뒤 공백을 뺀다', () => {
  expect(
    toStudentListParams({
      ...DEFAULT_STUDENT_FILTERS,
      name: ' 김 ',
      grade: '2',
      classNum: '1',
      sex: 'MAN',
      role: 'STUDENT_COUNCIL',
      sortBy: 'NAME',
    }),
  ).toEqual({
    name: '김',
    grade: 2,
    classNum: 1,
    sex: 'MAN',
    role: 'STUDENT_COUNCIL',
    sortBy: 'NAME',
  });
});

it('졸업·자퇴는 role과 include 값을 함께 보내고, 비어 있는 학번 대신 등록 순서로 정렬한다', () => {
  expect(toStudentListParams({ ...DEFAULT_STUDENT_FILTERS, status: 'GRADUATE' })).toEqual({
    role: 'GRADUATE',
    includeGraduates: true,
    sortBy: 'ID',
  });
  expect(toStudentListParams({ ...DEFAULT_STUDENT_FILTERS, status: 'WITHDRAWN' })).toEqual({
    role: 'WITHDRAWN',
    includeWithdrawn: true,
    sortBy: 'ID',
  });
});

it('재학이 아닌 상태로 바꾸면 학년·반·구분을 비운다', () => {
  const filters = { ...DEFAULT_STUDENT_FILTERS, name: '김', grade: '3', role: 'STUDENT_COUNCIL' };

  expect(
    changeStudentFilters(filters as typeof DEFAULT_STUDENT_FILTERS, { status: 'GRADUATE' }),
  ).toEqual({ ...DEFAULT_STUDENT_FILTERS, name: '김', status: 'GRADUATE' });
});
