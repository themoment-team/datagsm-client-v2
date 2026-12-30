import { beforeEach, expect, it, vi } from 'vitest';

// env.ts는 불러오는 시점에 검증하므로, 케이스마다 모듈을 새로 불러온다.
beforeEach(() => {
  vi.resetModules();
  vi.stubEnv('APP_ADMIN_URL', 'http://localhost:3001');
  vi.stubEnv('APP_STATUS_URL', 'http://localhost:3003');
});

it('API_BASE_URL이 없으면 throw한다', async () => {
  vi.stubEnv('API_BASE_URL', undefined);

  await expect(import('./env')).rejects.toThrow('API_BASE_URL: 값이 없습니다');
});

it('API_BASE_URL이 http(s) URL이 아니면 throw한다', async () => {
  vi.stubEnv('API_BASE_URL', 'localhost:8080');

  await expect(import('./env')).rejects.toThrow('API_BASE_URL: http 또는 https URL이어야 합니다');
});

it('API_BASE_URL이 올바르면 값을 그대로 준다', async () => {
  vi.stubEnv('API_BASE_URL', 'http://localhost:8080');

  const { env } = await import('./env');

  expect(env.API_BASE_URL).toBe('http://localhost:8080');
});

it.each(['APP_ADMIN_URL', 'APP_STATUS_URL'])('%s이 없으면 throw한다', async (name) => {
  vi.stubEnv(name, undefined);

  await expect(import('./env')).rejects.toThrow(`${name}: 값이 없습니다`);
});

it('APP_ADMIN_URL과 APP_STATUS_URL을 받고 다른 앱 주소는 받지 않는다', async () => {
  vi.stubEnv('API_BASE_URL', 'http://localhost:8080');
  vi.stubEnv('APP_CLIENT_URL', 'http://localhost:3000');

  const { env } = await import('./env');

  expect(env.APP_ADMIN_URL).toBe('http://localhost:3001');
  expect(env.APP_STATUS_URL).toBe('http://localhost:3003');
  expect(env).not.toHaveProperty('APP_CLIENT_URL');
});
