import { expect, it } from 'vitest';

import { getResetConfirmTitle, type ResetField, toggleResetField } from './resetField';

it.each<[ResetField[], string]>([
  [['STUDENT_NUMBER'], '학생 3명의 학번을 초기화할까요?'],
  [['STUDENT_NUMBER', 'DORMITORY_ROOM_NUMBER'], '학생 3명의 학번·기숙사 호실을 초기화할까요?'],
  [['MAJOR_CLUB', 'AUTONOMOUS_CLUB'], '학생 3명의 전공동아리·자율동아리를 초기화할까요?'],
])('마지막 정보에 맞는 조사를 붙인다: %j', (fields, title) => {
  expect(getResetConfirmTitle(3, fields)).toBe(title);
});

it('고른 순서와 상관없이 화면 순서로 담고, 다시 고르면 뺀다', () => {
  const fields = toggleResetField(['AUTONOMOUS_CLUB'], 'STUDENT_NUMBER');

  expect(fields).toEqual(['STUDENT_NUMBER', 'AUTONOMOUS_CLUB']);
  expect(toggleResetField(fields, 'AUTONOMOUS_CLUB')).toEqual(['STUDENT_NUMBER']);
});
