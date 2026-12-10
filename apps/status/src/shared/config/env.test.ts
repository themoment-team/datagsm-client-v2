import { beforeEach, expect, it, vi } from 'vitest';

// env.ts는 불러오는 시점에 검증하므로, 케이스마다 모듈을 새로 불러온다.
beforeEach(() => {
  vi.resetModules();
  vi.stubEnv('APP_CLIENT_URL', 'http://localhost:3000');
});

it('APP_CLIENT_URL만 받는다', async () => {
  vi.stubEnv('API_BASE_URL', 'http://localhost:8080');
  vi.stubEnv('STATUS_WEB_BASE_URL', 'http://localhost:8081');

  const { env } = await import('./env');

  expect(env).toEqual({ APP_CLIENT_URL: 'http://localhost:3000' });
});

it('APP_CLIENT_URL이 없으면 throw한다', async () => {
  vi.stubEnv('APP_CLIENT_URL', undefined);

  await expect(import('./env')).rejects.toThrow('APP_CLIENT_URL: 값이 없습니다');
});

it('APP_CLIENT_URL이 http(s) URL이 아니면 throw한다', async () => {
  vi.stubEnv('APP_CLIENT_URL', 'datagsm.kr');

  await expect(import('./env')).rejects.toThrow('APP_CLIENT_URL: http 또는 https URL이어야 합니다');
});
