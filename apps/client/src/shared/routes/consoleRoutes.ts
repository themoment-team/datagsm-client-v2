// 콘솔(로그인한 사용자 화면)의 경로다. 모두 이 앱 안 경로이고 로그인이 필요하다.
// 사이드바 메뉴(_app/config)와 콘솔 404 판별(_pages/not-found)이 함께 쓴다.
// 경로를 더하거나 바꾸면 proxy.ts matcher와 사이드바 메뉴도 함께 고친다(테스트가 셋이 같은지 확인한다).
export const CONSOLE_ROUTES = {
  applications: '/applications',
  clients: '/clients',
  apiKeys: '/api-keys',
  events: '/events',
  projects: '/projects',
  aiHarness: '/ai-harness',
  status: '/status',
  docs: '/docs',
  me: '/me',
} as const;
