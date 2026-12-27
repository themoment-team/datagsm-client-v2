import type { Student } from '@datagsm/core/entities/student';
import { expect, it } from 'vitest';

import {
  EMPTY_STUDENT_FORM,
  getMajorByStudentNumber,
  isStudentFormFilled,
  type StudentFormInput,
  StudentFormSchema,
  toCreateStudentRequest,
  toStudentFormInput,
  toUpdateStudentRequest,
} from './studentFormSchema';

const input: StudentFormInput = {
  name: ' 김유찬 ',
  email: 's25008@gsm.hs.kr',
  sex: 'MAN',
  role: 'GENERAL_STUDENT',
  studentNumber: '2107',
  dormitoryRoom: '315호',
  majorClubId: '1',
  autonomousClubId: '',
};

const getError = (change: Partial<StudentFormInput>) =>
  StudentFormSchema.safeParse({ ...input, ...change }).error?.issues[0]?.message;

it('학번을 학년·반·번호로 나누고 호실과 동아리를 서버 값으로 바꾼다', () => {
  expect(toCreateStudentRequest(StudentFormSchema.parse(input))).toEqual({
    name: '김유찬',
    email: 's25008@gsm.hs.kr',
    sex: 'MAN',
    role: 'GENERAL_STUDENT',
    grade: 2,
    classNum: 1,
    number: 7,
    dormitoryRoomNumber: 315,
    majorClubId: 1,
    autonomousClubId: null,
  });
});

it.each(['1101', '3418'])('학번 %s는 받는다', (studentNumber) => {
  expect(getError({ studentNumber })).toBeUndefined();
});

it.each(['4101', '1501', '1100', '1119'])('범위를 벗어난 학번 %s는 막는다', (studentNumber) => {
  expect(getError({ studentNumber })).toBe('1~3학년, 1~4반, 1~18번만 쓸 수 있습니다');
});

it.each(['210', '21077', '21a7'])('네 자리 숫자가 아닌 학번 %s는 막는다', (studentNumber) => {
  expect(getError({ studentNumber })).toBe('학번을 네 자리로 입력하세요(예: 2107)');
});

it('호실은 201~518만 받고 비워 둘 수 있다', () => {
  for (const dormitoryRoom of ['', '201', '518호']) {
    expect(getError({ dormitoryRoom })).toBeUndefined();
  }
  for (const dormitoryRoom of ['200', '519', '31', '3155', '삼백호']) {
    expect(getError({ dormitoryRoom })).toBe('201~518 사이의 호실을 입력하세요');
  }
});

it('이름과 이메일의 길이와 형식을 검사한다', () => {
  expect(getError({ name: '가'.repeat(30) })).toBeUndefined();
  expect(getError({ name: '가'.repeat(31) })).toBe('이름은 30자까지 쓸 수 있습니다');
  expect(getError({ email: 's25008' })).toBe('이메일 주소를 바르게 입력하세요');
  expect(getError({ email: `${'a'.repeat(39)}@gsm.hs.kr` })).toBeUndefined();
  expect(getError({ email: `${'a'.repeat(41)}@gsm.hs.kr` })).toBe(
    '이메일은 50자까지 쓸 수 있습니다',
  );
});

it('필수 칸이 공백뿐이면 입력이 끝나지 않은 것으로 보고, 호실과 동아리는 보지 않는다', () => {
  expect(isStudentFormFilled(EMPTY_STUDENT_FORM)).toBe(false);
  expect(isStudentFormFilled({ ...input, name: '  ' })).toBe(false);
  expect(isStudentFormFilled({ ...input, dormitoryRoom: '', majorClubId: '' })).toBe(true);
});

it('학과는 학번의 반으로 정하고 학번이 틀리면 비운다', () => {
  expect(getMajorByStudentNumber('1305')).toBe('SMART_IOT');
  expect(getMajorByStudentNumber('130')).toBeNull();
});

it('수정 요청에는 화면에 없는 전공과 GitHub 아이디를 기존 값으로 싣는다', () => {
  const student: Student = {
    id: 7,
    name: '김유찬',
    sex: 'MAN',
    email: 's25008@gsm.hs.kr',
    grade: 2,
    classNum: 1,
    number: 7,
    studentNumber: 2107,
    major: 'SW_DEVELOPMENT',
    specialty: '백엔드',
    role: 'GENERAL_STUDENT',
    dormitoryFloor: 3,
    dormitoryRoom: 315,
    majorClub: { id: 1, name: '더모먼트' },
    autonomousClub: null,
    githubId: 'octocat',
    githubUrl: null,
  };
  const values = StudentFormSchema.parse(toStudentFormInput(student));

  expect(toUpdateStudentRequest(student, values)).toMatchObject({
    grade: 2,
    classNum: 1,
    number: 7,
    dormitoryRoomNumber: 315,
    majorClubId: 1,
    autonomousClubId: null,
    specialty: '백엔드',
    githubId: 'octocat',
  });
});
