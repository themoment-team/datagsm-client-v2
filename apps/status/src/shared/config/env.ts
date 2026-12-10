import { AppUrlsEnvSchema, parseEnv } from '@datagsm/core/shared/config';

// 서버에서만 불러온다. 값은 브라우저에 전달되지 않으므로 클라이언트 코드에서 불러오면 검증에 실패한다.
// status 앱은 DataGSM API를 호출하지 않아 공통 변수(API_BASE_URL)를 받지 않는다.
// 로그인하지 않는 공개 사이트라 OAuth 값도 받지 않는다. 404에서 랜딩으로 보낼 client 주소(APP_CLIENT_URL)만 받는다.
// 서버 상태를 재는 화면은 지금 client의 콘솔(/status)에만 있어 상태 서버 주소(STATUS_*_BASE_URL)도 client가 받는다.
export const env = parseEnv(AppUrlsEnvSchema.pick({ APP_CLIENT_URL: true }), {
  APP_CLIENT_URL: process.env.APP_CLIENT_URL,
});
