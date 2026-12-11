import { describe, expect, it } from 'vitest';

import {
  SIGN_UP_DEFAULT_VALUES,
  STUDENT_SIGN_UP_SCHEMA,
  TEACHER_SIGN_UP_SCHEMA,
  toCreateAccountRequest,
} from './signUpSchema';

const VALID = {
  ...SIGN_UP_DEFAULT_VALUES,
  emailId: 's25008',
  code: '25095814',
  verified: true,
  password: 'password1',
  passwordConfirm: 'password1',
  agreed: true,
};

const messages = (schema: typeof STUDENT_SIGN_UP_SCHEMA, values: typeof VALID) =>
  Object.fromEntries(
    (schema.safeParse(values).error?.issues ?? []).map(({ path, message }) => [path[0], message]),
  );

describe('학생 가입', () => {
  it('모두 채우면 통과한다', () => {
    expect(STUDENT_SIGN_UP_SCHEMA.safeParse(VALID).success).toBe(true);
  });

  it.each([
    [{ verified: false, code: '' }, '이메일 인증을 마치세요'],
    [{ verified: false, code: '25095814' }, '이메일 인증을 마치세요'],
    [{ verified: false, code: '250958' }, '인증 코드는 8자리입니다'],
  ])('인증을 마치지 않으면(%o) 코드 칸에 "%s"', (patch, message) => {
    expect(messages(STUDENT_SIGN_UP_SCHEMA, { ...VALID, ...patch }).code).toBe(message);
  });

  it.each([
    ['', '비밀번호를 입력하세요'],
    ['password', '영문과 숫자를 섞어 8자 이상 입력하세요'],
    ['12345678', '영문과 숫자를 섞어 8자 이상 입력하세요'],
    ['pass1', '영문과 숫자를 섞어 8자 이상 입력하세요'],
  ])('비밀번호 "%s"는 "%s"', (password, message) => {
    expect(
      messages(STUDENT_SIGN_UP_SCHEMA, { ...VALID, password, passwordConfirm: password }).password,
    ).toBe(message);
  });

  it('비밀번호 확인이 비었거나 다르면 알린다', () => {
    expect(
      messages(STUDENT_SIGN_UP_SCHEMA, { ...VALID, passwordConfirm: '' }).passwordConfirm,
    ).toBe('비밀번호를 한 번 더 입력하세요');
    expect(
      messages(STUDENT_SIGN_UP_SCHEMA, { ...VALID, passwordConfirm: 'password2' }).passwordConfirm,
    ).toBe('비밀번호가 일치하지 않습니다');
  });

  it('처리방침에 동의하지 않으면 알린다', () => {
    expect(messages(STUDENT_SIGN_UP_SCHEMA, { ...VALID, agreed: false }).agreed).toBe(
      '개인정보 처리방침에 동의하세요',
    );
  });

  it('선생님 항목은 검사하지 않는다', () => {
    expect(STUDENT_SIGN_UP_SCHEMA.safeParse({ ...VALID, name: '', department: '' }).success).toBe(
      true,
    );
  });
});

describe('선생님 가입', () => {
  it('성함과 소속 부서가 없으면 알린다', () => {
    expect(messages(TEACHER_SIGN_UP_SCHEMA, VALID)).toEqual({
      name: '성함을 입력하세요',
      department: '소속 부서를 고르세요',
    });
  });

  it('성함은 10자, 소개는 100자까지다', () => {
    const result = messages(TEACHER_SIGN_UP_SCHEMA, {
      ...VALID,
      name: '가'.repeat(11),
      department: 'GRADE',
      description: '가'.repeat(101),
    });

    expect(result.name).toBe('성함은 10자까지 입력할 수 있습니다');
    expect(result.description).toBe('소개는 100자까지 입력할 수 있습니다');
  });
});

describe('toCreateAccountRequest', () => {
  it('학생은 이메일에 학교 도메인을 붙이고 선생님 항목을 보내지 않는다', () => {
    const values = STUDENT_SIGN_UP_SCHEMA.parse({ ...VALID, emailId: 's25008@gsm.hs.kr' });

    expect(toCreateAccountRequest('STUDENT', values)).toEqual({
      objectType: 'STUDENT',
      email: 's25008@gsm.hs.kr',
      password: 'password1',
      code: '25095814',
    });
  });

  it('선생님은 성함·부서를 보내고 빈 소개는 빼고 보낸다', () => {
    const values = TEACHER_SIGN_UP_SCHEMA.parse({ ...VALID, name: '김선생', department: 'GRADE' });

    expect(toCreateAccountRequest('TEACHER', values)).toEqual({
      objectType: 'TEACHER',
      email: 's25008@gsm.hs.kr',
      password: 'password1',
      code: '25095814',
      name: '김선생',
      department: 'GRADE',
      description: undefined,
    });
  });
});
