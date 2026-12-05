import { expect, it } from 'vitest';

import { ResetPasswordSchema, toResetPasswordRequest } from './resetPasswordSchema';

const VALID = {
  emailId: 's25008',
  code: '25095814',
  password: 'password1',
  passwordConfirm: 'password1',
};

const messages = (values: typeof VALID) =>
  Object.fromEntries(
    (ResetPasswordSchema.safeParse(values).error?.issues ?? []).map(({ path, message }) => [
      path[0],
      message,
    ]),
  );

it('모두 채우면 통과하고, 요청에는 학교 도메인을 붙인 이메일과 newPassword를 싣는다', () => {
  expect(toResetPasswordRequest(ResetPasswordSchema.parse(VALID))).toEqual({
    email: 's25008@gsm.hs.kr',
    code: '25095814',
    newPassword: 'password1',
  });
});

it.each([
  ['', '메일로 받은 코드를 입력하세요'],
  ['250958', '인증 코드는 8자리입니다'],
  ['2509581a', '인증 코드는 8자리입니다'],
])('코드 "%s"는 "%s"', (code, message) => {
  expect(messages({ ...VALID, code }).code).toBe(message);
});

it('새 비밀번호 규칙과 확인은 회원가입과 같은 문구로 알린다', () => {
  expect(messages({ ...VALID, password: '', passwordConfirm: '' })).toEqual({
    password: '새 비밀번호를 입력하세요',
    passwordConfirm: '새 비밀번호를 한 번 더 입력하세요',
  });
  expect(messages({ ...VALID, password: 'password', passwordConfirm: 'password' }).password).toBe(
    '영문과 숫자를 섞어 8자 이상 입력하세요',
  );
  expect(messages({ ...VALID, passwordConfirm: 'password2' }).passwordConfirm).toBe(
    '비밀번호가 일치하지 않습니다',
  );
});
