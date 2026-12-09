// 모든 앱(서브도메인)이 함께 읽는 쿠키의 Domain이다. 테마 선택과 로그인 표시 쿠키가 쓴다.
// datagsm.kr과 그 서브도메인이면 공유 Domain을, 그 밖(localhost, 미리보기 주소)이면 host-only를 쓴다.
// 로컬은 쿠키가 포트를 구분하지 않아 host-only로도 localhost:3000~3005가 함께 쓴다.
const SHARED_COOKIE_DOMAIN = 'datagsm.kr';

export const getSharedCookieDomain = (hostname: string) =>
  hostname === SHARED_COOKIE_DOMAIN || hostname.endsWith(`.${SHARED_COOKIE_DOMAIN}`)
    ? SHARED_COOKIE_DOMAIN
    : undefined;
