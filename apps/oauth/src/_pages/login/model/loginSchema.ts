import { z } from 'zod';

import { SchoolEmailIdSchema, toSchoolEmail } from '@/shared/lib';

// 폼 값은 아이디(emailId)와 비밀번호이고, 제출 값은 도메인을 붙인 email과 비밀번호다.
export const LoginSchema = z
  .object({
    emailId: SchoolEmailIdSchema,
    password: z.string().min(1, '비밀번호를 입력하세요'),
  })
  .transform(({ emailId, password }) => ({ email: toSchoolEmail(emailId), password }));

export type LoginRequest = z.output<typeof LoginSchema>;
