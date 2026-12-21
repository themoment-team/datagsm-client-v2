import {
  AppEnvSchema,
  AppUrlsEnvSchema,
  OauthEnvSchema,
  parseEnv,
  readOauthEnv,
  readStatusEnv,
  StatusEnvSchema,
} from '@datagsm/core/shared/config';

// 서버에서만 불러온다. API_BASE_URL은 브라우저에 전달되지 않으므로 클라이언트 코드에서 불러오면 검증에 실패한다.
// 공통 변수와 검증 규칙은 core의 AppEnvSchema에 있다. 이 앱 전용 변수는 AppEnvSchema.extend({...})로 더하고
// 아래 객체에 process.env 값을 함께 넘긴다.
// 로그인에 쓰는 OAuth 값(OAUTH_*)과 서비스 상태 화면이 확인할 서버 주소(STATUS_*_BASE_URL)도 함께 받는다.
// 상태 서버 주소는 공개 status 사이트와 같은 core 스키마로 검증한다.
// 이 앱의 배포 주소(APP_CLIENT_URL)는 메타데이터(metadataBase)에 쓴다.
export const env = parseEnv(
  AppEnvSchema.extend({
    APP_CLIENT_URL: AppUrlsEnvSchema.shape.APP_CLIENT_URL,
    ...OauthEnvSchema.shape,
    ...StatusEnvSchema.shape,
  }),
  {
    API_BASE_URL: process.env.API_BASE_URL,
    APP_CLIENT_URL: process.env.APP_CLIENT_URL,
    ...readOauthEnv(process.env),
    ...readStatusEnv(process.env),
  },
);
