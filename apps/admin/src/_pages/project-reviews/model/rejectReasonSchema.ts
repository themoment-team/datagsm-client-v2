import { z } from 'zod';

// 서버가 받는 거절 사유 길이의 상한이다.
export const REJECT_REASON_MAX_LENGTH = 500;

export const RejectReasonSchema = z.object({
  reason: z
    .string()
    .trim()
    .min(1, '거절 사유를 입력하세요')
    .max(REJECT_REASON_MAX_LENGTH, `거절 사유는 ${REJECT_REASON_MAX_LENGTH}자까지 쓸 수 있습니다`),
});

export type RejectReasonRequest = z.infer<typeof RejectReasonSchema>;
