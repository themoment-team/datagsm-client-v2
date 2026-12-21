import {
  AppUrlsEnvSchema,
  parseEnv,
  readStatusEnv,
  StatusEnvSchema,
} from '@datagsm/core/shared/config';

// 서버에서만 불러온다. 값은 브라우저에 전달되지 않으므로 클라이언트 코드에서 불러오면 검증에 실패한다.
// status 앱은 DataGSM API를 호출하지 않아 공통 변수(API_BASE_URL)를 받지 않는다.
// 로그인하지 않는 공개 사이트라 OAuth 값도 받지 않는다. 404에서 랜딩으로 보낼 client 주소(APP_CLIENT_URL),
// 메타데이터·sitemap·robots를 절대 URL로 만들 이 앱의 배포 주소(APP_STATUS_URL),
// 홈에서 상태를 확인할 서버 주소(STATUS_*_BASE_URL)를 받는다. 상태 서버 주소는 client 콘솔과 같은 core 스키마로 검증한다.
export const env = parseEnv(
  AppUrlsEnvSchema.pick({ APP_CLIENT_URL: true, APP_STATUS_URL: true }).extend(
    StatusEnvSchema.shape,
  ),
  {
    APP_CLIENT_URL: process.env.APP_CLIENT_URL,
    APP_STATUS_URL: process.env.APP_STATUS_URL,
    ...readStatusEnv(process.env),
  },
);
