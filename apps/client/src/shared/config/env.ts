import { AppEnvSchema, OauthEnvSchema, parseEnv, readOauthEnv } from '@datagsm/core/shared/config';

// 서버에서만 불러온다. API_BASE_URL은 브라우저에 전달되지 않으므로 클라이언트 코드에서 불러오면 검증에 실패한다.
// 공통 변수와 검증 규칙은 core의 AppEnvSchema에 있다. 이 앱 전용 변수는 AppEnvSchema.extend({...})로 더하고
// 아래 객체에 process.env 값을 함께 넘긴다.
// 로그인에 쓰는 OAuth 값(OAUTH_*)과 서비스 상태 화면이 확인할 서버 주소(STATUS_*_BASE_URL)도 함께 받는다.
// 상태 서버 주소는 공개하지 않는다. URL 검증 규칙과 오류 메시지는 API_BASE_URL과 같다.
const BaseUrlSchema = AppEnvSchema.shape.API_BASE_URL;

export const env = parseEnv(
  AppEnvSchema.extend({
    ...OauthEnvSchema.shape,
    STATUS_WEB_BASE_URL: BaseUrlSchema,
    STATUS_OPENAPI_BASE_URL: BaseUrlSchema,
    STATUS_OAUTH_AUTHORIZATION_BASE_URL: BaseUrlSchema,
    STATUS_OAUTH_RESOURCE_BASE_URL: BaseUrlSchema,
  }),
  {
    API_BASE_URL: process.env.API_BASE_URL,
    ...readOauthEnv(process.env),
    STATUS_WEB_BASE_URL: process.env.STATUS_WEB_BASE_URL,
    STATUS_OPENAPI_BASE_URL: process.env.STATUS_OPENAPI_BASE_URL,
    STATUS_OAUTH_AUTHORIZATION_BASE_URL: process.env.STATUS_OAUTH_AUTHORIZATION_BASE_URL,
    STATUS_OAUTH_RESOURCE_BASE_URL: process.env.STATUS_OAUTH_RESOURCE_BASE_URL,
  },
);
