import { defineConfig, devices } from '@playwright/test';

const port = 3003;
const baseURL = `http://localhost:${port}`;

export default defineConfig({
  testDir: './e2e',
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  reporter: 'list',
  use: {
    trace: 'retain-on-failure',
    // 화면은 client에 로그인한 사용자에게만 보이므로, client가 저장하는 로그인 표시 쿠키를 넣어 둔다.
    // 쿠키 이름은 core shared/auth/cookies.ts의 SIGNED_IN_COOKIE다. 로그아웃 상태는 signed-out.spec.ts가 확인한다.
    storageState: {
      cookies: [
        {
          name: 'datagsm_signed_in',
          value: '1',
          domain: 'localhost',
          path: '/',
          expires: -1,
          httpOnly: true,
          secure: false,
          sameSite: 'Lax',
        },
      ],
      origins: [],
    },
  },
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'], baseURL },
    },
  ],
  // 배포와 같은 조건으로 확인하려고 빌드한 뒤 띄운다. 현재 검사는 백엔드 없이 통과하는 화면만 다룬다.
  // 셸이나 .env.local의 값과 상관없이 같은 조건이 되도록 서버 주소와 포트를 직접 넘긴다.
  // CI에서는 앞의 Build 단계(turbo, 캐시 사용)가 만든 결과를 띄우기만 한다. 같은 앱을 두 번 빌드하지 않으려는 것이다.
  // CI 빌드는 ci.yml의 env 값으로 만들어지고, 아래 env는 next start의 실행 환경에 들어간다.
  webServer: {
    command: process.env.CI
      ? `pnpm exec next start --port ${port}`
      : `pnpm build && pnpm exec next start --port ${port}`,
    // /는 로그인 표시 쿠키가 없으면 client로 리다이렉트하므로, 준비 확인은 리다이렉트하지 않는 정적 파일로 한다.
    url: `${baseURL}/icon.svg`,
    env: {
      APP_CLIENT_URL: 'http://localhost:3000',
      APP_DOCS_URL: 'http://localhost:3002',
      APP_STATUS_URL: 'http://localhost:3003',
      APP_PROJECTS_URL: 'http://localhost:3005',
      OAUTH_AUTHORIZATION_BASE_URL: 'http://localhost:8083',
      // 상태 서버는 띄우지 않는다. 화면은 모든 서버를 장애로 표시하고, 검사는 그 상태에서도 통과해야 한다.
      STATUS_WEB_BASE_URL: 'http://localhost:8081',
      STATUS_OPENAPI_BASE_URL: 'http://localhost:8082',
      STATUS_OAUTH_AUTHORIZATION_BASE_URL: 'http://localhost:8083',
      STATUS_OAUTH_RESOURCE_BASE_URL: 'http://localhost:8084',
    },
    reuseExistingServer: false,
    timeout: 180 * 1000,
  },
});
