import { beforeEach, expect, it, vi } from 'vitest';

// env.ts는 불러오는 시점에 검증하므로, 케이스마다 모듈을 새로 불러온다.
// 케이스마다 하나만 바꾸도록 나머지 필수 변수는 올바른 값으로 채워 둔다.
beforeEach(() => {
  vi.resetModules();
  vi.stubEnv('API_BASE_URL', 'http://localhost:8080');
  vi.stubEnv('APP_CLIENT_URL', 'http://localhost:3000');
  vi.stubEnv('APP_DOCS_URL', 'http://localhost:3002');
  vi.stubEnv('APP_STATUS_URL', 'http://localhost:3003');
  vi.stubEnv('APP_OAUTH_URL', 'http://localhost:3004');
  vi.stubEnv('OAUTH_AUTHORIZATION_BASE_URL', 'http://localhost:8083');
});

it('API_BASE_URL이 없으면 throw한다', async () => {
  vi.stubEnv('API_BASE_URL', undefined);

  await expect(import('./env')).rejects.toThrow('API_BASE_URL: 값이 없습니다');
});

it('API_BASE_URL이 http(s) URL이 아니면 throw한다', async () => {
  vi.stubEnv('API_BASE_URL', 'localhost:8080');

  await expect(import('./env')).rejects.toThrow('API_BASE_URL: http 또는 https URL이어야 합니다');
});

it('APP_CLIENT_URL이 없으면 throw한다', async () => {
  vi.stubEnv('APP_CLIENT_URL', undefined);

  await expect(import('./env')).rejects.toThrow('APP_CLIENT_URL: 값이 없습니다');
});

it('OAUTH_AUTHORIZATION_BASE_URL이 없으면 throw한다', async () => {
  vi.stubEnv('OAUTH_AUTHORIZATION_BASE_URL', undefined);

  await expect(import('./env')).rejects.toThrow('OAUTH_AUTHORIZATION_BASE_URL: 값이 없습니다');
});

it.each(['APP_DOCS_URL', 'APP_STATUS_URL', 'APP_OAUTH_URL'])(
  '%s가 없으면 throw한다',
  async (name) => {
    vi.stubEnv(name, undefined);

    await expect(import('./env')).rejects.toThrow(`${name}: 값이 없습니다`);
  },
);

it('값이 올바르면 그대로 준다', async () => {
  const { env } = await import('./env');

  expect(env).toEqual({
    API_BASE_URL: 'http://localhost:8080',
    APP_CLIENT_URL: 'http://localhost:3000',
    APP_DOCS_URL: 'http://localhost:3002',
    APP_STATUS_URL: 'http://localhost:3003',
    APP_OAUTH_URL: 'http://localhost:3004',
    OAUTH_AUTHORIZATION_BASE_URL: 'http://localhost:8083',
  });
});
