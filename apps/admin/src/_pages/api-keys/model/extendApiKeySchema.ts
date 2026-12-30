import { z } from 'zod';

export const EXTEND_DAYS_MESSAGE = '1~365 사이의 숫자를 입력하세요';

// 입력칸의 글자를 받아 서버에 보낼 숫자로 바꾼다. 범위는 서버(ExtendApiKeyReqDto)와 같다.
export const ExtendApiKeySchema = z.object({
  days: z
    .string()
    .trim()
    .regex(/^\d+$/, EXTEND_DAYS_MESSAGE)
    .transform(Number)
    .pipe(z.number().min(1, EXTEND_DAYS_MESSAGE).max(365, EXTEND_DAYS_MESSAGE)),
});

export type ExtendApiKeyRequest = z.infer<typeof ExtendApiKeySchema>;
