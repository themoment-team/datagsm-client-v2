import { z } from 'zod';

import { AppEnvSchema } from './appEnv';

// 서비스 상태를 확인할 서버의 base URL이다. client 콘솔(/status)과 공개 status 사이트가 함께 쓴다.
// 공개하지 않는 주소라 .env.local과 Vercel에만 실제 값을 넣는다. URL 검증 규칙과 오류 메시지는 API_BASE_URL과 같다.
const BaseUrlSchema = AppEnvSchema.shape.API_BASE_URL;

export const StatusEnvSchema = z.object({
  STATUS_WEB_BASE_URL: BaseUrlSchema,
  STATUS_OPENAPI_BASE_URL: BaseUrlSchema,
  STATUS_OAUTH_AUTHORIZATION_BASE_URL: BaseUrlSchema,
  STATUS_OAUTH_RESOURCE_BASE_URL: BaseUrlSchema,
});

export type StatusEnv = z.infer<typeof StatusEnvSchema>;

export const readStatusEnv = (source: Record<string, string | undefined>) => ({
  STATUS_WEB_BASE_URL: source.STATUS_WEB_BASE_URL,
  STATUS_OPENAPI_BASE_URL: source.STATUS_OPENAPI_BASE_URL,
  STATUS_OAUTH_AUTHORIZATION_BASE_URL: source.STATUS_OAUTH_AUTHORIZATION_BASE_URL,
  STATUS_OAUTH_RESOURCE_BASE_URL: source.STATUS_OAUTH_RESOURCE_BASE_URL,
});
