import { describe, expect, it } from 'vitest';

import { createDataEditSchema, isKnownDataEditField, toDataEditPayload } from './dataEdit';

describe('createDataEditSchema', () => {
  const schema = createDataEditSchema(['STUDENT_NUMBER', 'DORMITORY_ROOM_NUMBER']);
  const check = (values: Record<string, string>) => schema.safeParse(values);

  it.each(['1101', '3418', '2103'])('학번 %s는 통과한다', (value) => {
    expect(check({ STUDENT_NUMBER: value, DORMITORY_ROOM_NUMBER: '301' }).success).toBe(true);
  });

  it.each([
    ['', '학번을 입력하세요'],
    ['210', '학번은 네 자리 숫자입니다'],
    ['21a3', '학번은 네 자리 숫자입니다'],
    ['4101', '학년 1~3, 반 1~4, 번호 01~18로 입력하세요'],
    ['1501', '학년 1~3, 반 1~4, 번호 01~18로 입력하세요'],
    ['1100', '학년 1~3, 반 1~4, 번호 01~18로 입력하세요'],
    ['1119', '학년 1~3, 반 1~4, 번호 01~18로 입력하세요'],
  ])('학번 "%s"는 "%s" 오류다', (value, message) => {
    const result = check({ STUDENT_NUMBER: value, DORMITORY_ROOM_NUMBER: '301' });
    expect(result.error?.issues[0]?.message).toBe(message);
  });

  it.each([
    ['', '기숙사 호실을 입력하세요'],
    ['30', '호실은 세 자리 숫자입니다'],
    ['200', '201호부터 518호 사이로 입력하세요'],
    ['519', '201호부터 518호 사이로 입력하세요'],
  ])('호실 "%s"는 "%s" 오류다', (value, message) => {
    const result = check({ STUDENT_NUMBER: '1101', DORMITORY_ROOM_NUMBER: value });
    expect(result.error?.issues[0]?.message).toBe(message);
  });

  it('동아리는 무소속(0)도 고를 수 있고 비어 있으면 오류다', () => {
    const clubSchema = createDataEditSchema(['AUTONOMOUS_CLUB', 'MAJOR_CLUB']);

    expect(clubSchema.safeParse({ AUTONOMOUS_CLUB: '0', MAJOR_CLUB: '3' }).success).toBe(true);
    expect(
      clubSchema
        .safeParse({ AUTONOMOUS_CLUB: '', MAJOR_CLUB: '' })
        .error?.issues.map(({ message }) => message),
    ).toEqual(['자율동아리를 고르세요', '전공동아리를 고르세요']);
  });
});

it('요청 값으로 바꾼다. 학번 네 자리는 학년·반·번호로 나눈다', () => {
  expect(
    toDataEditPayload({
      STUDENT_NUMBER: '2103',
      DORMITORY_ROOM_NUMBER: '301',
      AUTONOMOUS_CLUB: '0',
      MAJOR_CLUB: '7',
    }),
  ).toEqual({
    studentGrade: 2,
    studentClass: 1,
    studentNumber: 3,
    dormitoryRoomNumber: 301,
    autonomousClubId: 0,
    majorClubId: 7,
  });
});

it('요청받지 않은 항목은 싣지 않는다', () => {
  expect(toDataEditPayload({ MAJOR_CLUB: '7' })).toEqual({ majorClubId: 7 });
});

it('화면이 아는 항목 이름만 받는다', () => {
  expect(isKnownDataEditField({ name: 'MAJOR_CLUB' })).toBe(true);
  expect(isKnownDataEditField({ name: 'PHONE_NUMBER' })).toBe(false);
});
