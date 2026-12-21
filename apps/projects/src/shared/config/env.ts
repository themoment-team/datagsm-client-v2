import { AppEnvSchema, AppUrlsEnvSchema, parseEnv } from '@datagsm/core/shared/config';

// 서버에서만 불러온다. API_BASE_URL은 브라우저에 전달되지 않으므로 클라이언트 코드에서 불러오면 검증에 실패한다.
// 공통 변수와 검증 규칙은 core의 AppEnvSchema에 있다. 이 앱 전용 변수는 AppEnvSchema.extend({...})로 더하고
// 아래 객체에 process.env 값을 함께 넘긴다.
// 로그인하지 않는 공개 사이트라 OAuth 값은 받지 않는다. 404에서 랜딩으로 보낼 client 주소(APP_CLIENT_URL)와
// 메타데이터·sitemap·robots를 절대 URL로 만들 이 앱의 배포 주소(APP_PROJECTS_URL)만 받는다.
export const env = parseEnv(
  AppEnvSchema.extend(
    AppUrlsEnvSchema.pick({ APP_CLIENT_URL: true, APP_PROJECTS_URL: true }).shape,
  ),
  {
    API_BASE_URL: process.env.API_BASE_URL,
    APP_CLIENT_URL: process.env.APP_CLIENT_URL,
    APP_PROJECTS_URL: process.env.APP_PROJECTS_URL,
  },
);
