import { beforeEach, expect, it, vi } from 'vitest';

const VALID = {
  APP_CLIENT_URL: 'http://localhost:3000',
  APP_STATUS_URL: 'http://localhost:3003',
  STATUS_WEB_BASE_URL: 'http://localhost:8081',
  STATUS_OPENAPI_BASE_URL: 'http://localhost:8082',
  STATUS_OAUTH_AUTHORIZATION_BASE_URL: 'http://localhost:8083',
  STATUS_OAUTH_RESOURCE_BASE_URL: 'http://localhost:8084',
};

// env.ts는 불러오는 시점에 검증하므로, 케이스마다 모듈을 새로 불러온다.
beforeEach(() => {
  vi.resetModules();

  for (const [key, value] of Object.entries(VALID)) {
    vi.stubEnv(key, value);
  }
});

it('APP_CLIENT_URL·APP_STATUS_URL과 상태 서버 주소만 받는다', async () => {
  vi.stubEnv('API_BASE_URL', 'http://localhost:8080');
  vi.stubEnv('APP_DOCS_URL', 'http://localhost:3002');

  const { env } = await import('./env');

  expect(env).toEqual(VALID);
});

it.each(Object.keys(VALID))('%s가 없으면 throw한다', async (key) => {
  vi.stubEnv(key, undefined);

  await expect(import('./env')).rejects.toThrow(`${key}: 값이 없습니다`);
});

it('APP_CLIENT_URL이 http(s) URL이 아니면 throw한다', async () => {
  vi.stubEnv('APP_CLIENT_URL', 'datagsm.kr');

  await expect(import('./env')).rejects.toThrow('APP_CLIENT_URL: http 또는 https URL이어야 합니다');
});
