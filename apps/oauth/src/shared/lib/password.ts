import type { z } from 'zod';

// 새 비밀번호 규칙이다. 인가 서버는 8~100자만 검사하고, 영문·숫자를 섞는 규칙은 화면이 더한다(v1과 같다).
const PASSWORD_RULE = /^(?=.*[A-Za-z])(?=.*\d).{8,100}$/;

// 새 비밀번호와 확인 칸을 검사해 오류를 칸(path)에 붙인다. 회원가입·비밀번호 초기화가 같은 문구를 쓴다.
export const checkNewPassword = (
  ctx: z.RefinementCtx,
  { password, passwordConfirm }: { password: string; passwordConfirm: string },
  label = '비밀번호',
) => {
  const issue = (path: string, message: string) =>
    ctx.addIssue({ code: 'custom', path: [path], message });

  if (password === '') {
    issue('password', `${label}를 입력하세요`);
  } else if (!PASSWORD_RULE.test(password)) {
    issue('password', '영문과 숫자를 섞어 8자 이상 입력하세요');
  }

  if (passwordConfirm === '') {
    issue('passwordConfirm', `${label}를 한 번 더 입력하세요`);
  } else if (password !== passwordConfirm) {
    issue('passwordConfirm', '비밀번호가 일치하지 않습니다');
  }
};
