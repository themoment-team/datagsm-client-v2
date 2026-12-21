import {
  AppEnvSchema,
  AppUrlsEnvSchema,
  OauthEnvSchema,
  parseEnv,
} from '@datagsm/core/shared/config';

// 서버에서만 불러온다. API_BASE_URL은 브라우저에 전달되지 않으므로 클라이언트 코드에서 불러오면 검증에 실패한다.
// 공통 변수와 검증 규칙은 core의 AppEnvSchema에 있다. 이 앱 전용 변수는 AppEnvSchema.extend({...})로 더하고
// 아래 객체에 process.env 값을 함께 넘긴다.
// oauth는 사이드바가 없어 앱 주소 중 필요한 것만 받는다. client(404의 'DataGSM으로 이동', 완료 창을 닫지 못할 때),
// docs·status(동의 화면이 서비스 정보를 불러오지 못했을 때 '기술문서'·'서버 상태 확인'),
// 이 앱 자신(메타데이터의 metadataBase).
// 로그인 화면의 세션 조회와 로그인 제출은 인가 서버(OAUTH_AUTHORIZATION_BASE_URL)로 보낸다.
// 이 앱은 OAuth client가 아니라서 client id·secret은 받지 않는다.
export const env = parseEnv(
  AppEnvSchema.extend({
    APP_CLIENT_URL: AppUrlsEnvSchema.shape.APP_CLIENT_URL,
    APP_DOCS_URL: AppUrlsEnvSchema.shape.APP_DOCS_URL,
    APP_STATUS_URL: AppUrlsEnvSchema.shape.APP_STATUS_URL,
    APP_OAUTH_URL: AppUrlsEnvSchema.shape.APP_OAUTH_URL,
    OAUTH_AUTHORIZATION_BASE_URL: OauthEnvSchema.shape.OAUTH_AUTHORIZATION_BASE_URL,
  }),
  {
    API_BASE_URL: process.env.API_BASE_URL,
    APP_CLIENT_URL: process.env.APP_CLIENT_URL,
    APP_DOCS_URL: process.env.APP_DOCS_URL,
    APP_STATUS_URL: process.env.APP_STATUS_URL,
    APP_OAUTH_URL: process.env.APP_OAUTH_URL,
    OAUTH_AUTHORIZATION_BASE_URL: process.env.OAUTH_AUTHORIZATION_BASE_URL,
  },
);
