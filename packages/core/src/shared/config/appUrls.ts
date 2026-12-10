import { z } from 'zod';

import { AppEnvSchema } from './appEnv';

// 다른 앱으로 보내는 링크(404의 'DataGSM으로 이동' 등)에 쓰는 앱 주소다.
// 앱마다 배포 주소가 달라서(로컬, Vercel 미리보기, 운영) 코드에 두지 않고 환경 변수로 받는다.
// 앱은 필요한 주소만 골라 받는다(AppUrlsEnvSchema.pick({ APP_CLIENT_URL: true })).
// URL 검증 규칙과 오류 메시지는 API_BASE_URL과 같다.
const AppUrlSchema = AppEnvSchema.shape.API_BASE_URL;

export const AppUrlsEnvSchema = z.object({
  APP_CLIENT_URL: AppUrlSchema,
  APP_DOCS_URL: AppUrlSchema,
  APP_STATUS_URL: AppUrlSchema,
});
