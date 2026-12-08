import { defineConfig, devices } from '@playwright/test';

const port = 3006;
const baseURL = `http://localhost:${port}`;
const apiBaseURL = 'http://localhost:8080';

export default defineConfig({
  testDir: './e2e',
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  reporter: 'list',
  use: {
    trace: 'retain-on-failure',
  },
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'], baseURL },
    },
  ],
  // 배포와 같은 조건으로 확인하려고 빌드한 뒤 띄운다. 현재 검사는 백엔드 없이 통과하는 화면만 다룬다.
  // 셸이나 .env.local의 값과 상관없이 같은 조건이 되도록 API 주소와 포트를 직접 넘긴다.
  // CI에서는 앞의 Build 단계(turbo, 캐시 사용)가 만든 결과를 띄우기만 한다. 같은 앱을 두 번 빌드하지 않으려는 것이다.
  // CI 빌드는 ci.yml의 env 값으로 만들어지고, 아래 env는 next start의 실행 환경에 들어간다.
  webServer: {
    command: process.env.CI
      ? `pnpm exec next start --port ${port}`
      : `pnpm build && pnpm exec next start --port ${port}`,
    // 홈(/)은 로그인으로 리다이렉트되고 그 끝의 인가 서버가 없어 준비 확인이 끝나지 않는다. 로그인이 필요 없는 정적 파일로 확인한다.
    url: `${baseURL}/icon.svg`,
    env: {
      APP_CLIENT_URL: 'http://localhost:3000',
      APP_DOCS_URL: 'http://localhost:3002',
      APP_STATUS_URL: 'http://localhost:3003',
      APP_PROJECTS_URL: 'http://localhost:3005',
      APP_HARNESS_URL: 'http://localhost:3006',
      API_BASE_URL: apiBaseURL,
      OAUTH_AUTHORIZATION_BASE_URL: 'http://localhost:8083',
      OAUTH_CLIENT_ID: 'e2e-client-id',
      OAUTH_CLIENT_SECRET: 'e2e-client-secret',
    },
    reuseExistingServer: false,
    timeout: 180 * 1000,
  },
});
