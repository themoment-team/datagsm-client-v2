import {
  AppEnvSchema,
  AppUrlsEnvSchema,
  OauthEnvSchema,
  parseEnv,
  readOauthEnv,
} from '@datagsm/core/shared/config';

// 서버에서만 불러온다. API_BASE_URL은 브라우저에 전달되지 않으므로 클라이언트 코드에서 불러오면 검증에 실패한다.
// 공통 변수와 검증 규칙은 core의 AppEnvSchema에 있다. 이 앱 전용 변수는 AppEnvSchema.extend({...})로 더하고
// 아래 객체에 process.env 값을 함께 넘긴다.
// 로그인에 쓰는 OAuth 값(OAUTH_*)과 메타데이터(metadataBase)에 쓰는 이 앱의 배포 주소(APP_ADMIN_URL),
// 계정을 확인하지 못했을 때 '서버 상태 확인'으로 보낼 status 앱 주소(APP_STATUS_URL)도 함께 받는다.
export const env = parseEnv(
  AppEnvSchema.extend({
    APP_ADMIN_URL: AppUrlsEnvSchema.shape.APP_ADMIN_URL,
    APP_STATUS_URL: AppUrlsEnvSchema.shape.APP_STATUS_URL,
    ...OauthEnvSchema.shape,
  }),
  {
    API_BASE_URL: process.env.API_BASE_URL,
    APP_ADMIN_URL: process.env.APP_ADMIN_URL,
    APP_STATUS_URL: process.env.APP_STATUS_URL,
    ...readOauthEnv(process.env),
  },
);
