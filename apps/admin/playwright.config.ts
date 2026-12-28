import { defineConfig, devices } from '@playwright/test';

const port = 3001;
const baseURL = `http://localhost:${port}`;
// 아무도 쓰지 않는 포트라 요청이 늘 바로 실패한다. 8080을 쓰면 로컬에 떠 있는 백엔드에 따라 계정 확인 결과가 달라진다.
const apiBaseURL = 'http://localhost:1';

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
    // 홈(/)은 학생 관리를 거쳐 인가 서버로 넘어가 띄웠는지 확인할 수 없으므로, 로그인 없이 바로 답하는 주소로 확인한다.
    url: `${baseURL}/robots.txt`,
    env: {
      // 이 앱의 배포 주소다. 메타데이터의 절대 URL이 띄운 주소를 가리키게 한다.
      APP_ADMIN_URL: baseURL,
      APP_STATUS_URL: 'http://localhost:3003',
      API_BASE_URL: apiBaseURL,
      OAUTH_AUTHORIZATION_BASE_URL: 'http://localhost:8083',
      OAUTH_CLIENT_ID: 'e2e-client-id',
      OAUTH_CLIENT_SECRET: 'e2e-client-secret',
    },
    reuseExistingServer: false,
    timeout: 180 * 1000,
  },
});
