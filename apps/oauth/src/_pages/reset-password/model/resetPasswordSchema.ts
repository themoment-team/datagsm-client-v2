import { z } from 'zod';

import { checkNewPassword, CODE_LENGTH, SchoolEmailIdSchema, toSchoolEmail } from '@/shared/lib';

// 칸 순서대로 검사해 위에서부터 오류를 보인다. 새 비밀번호 규칙은 회원가입과 같다.
export const ResetPasswordSchema = z
  .object({
    emailId: SchoolEmailIdSchema,
    code: z.string().trim(),
    password: z.string(),
    passwordConfirm: z.string(),
  })
  .superRefine((values, ctx) => {
    if (values.code === '') {
      ctx.addIssue({ code: 'custom', path: ['code'], message: '메일로 받은 코드를 입력하세요' });
    } else if (values.code.length !== CODE_LENGTH || !/^\d+$/.test(values.code)) {
      ctx.addIssue({
        code: 'custom',
        path: ['code'],
        message: `인증 코드는 ${CODE_LENGTH}자리입니다`,
      });
    }

    checkNewPassword(ctx, values, '새 비밀번호');
  });

export type ResetPasswordFormValues = z.input<typeof ResetPasswordSchema>;

export const RESET_PASSWORD_DEFAULT_VALUES: ResetPasswordFormValues = {
  emailId: '',
  code: '',
  password: '',
  passwordConfirm: '',
};

// 인가 서버 PUT /v1/accounts/password 본문(ChangePasswordReqDto)이다.
export interface ResetPasswordRequest {
  email: string;
  code: string;
  newPassword: string;
}

export const toResetPasswordRequest = ({
  emailId,
  code,
  password,
}: z.output<typeof ResetPasswordSchema>): ResetPasswordRequest => ({
  email: toSchoolEmail(emailId),
  code,
  newPassword: password,
});
