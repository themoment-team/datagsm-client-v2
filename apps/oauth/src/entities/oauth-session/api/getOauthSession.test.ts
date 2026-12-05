import { afterEach, expect, it, vi } from 'vitest';

import { get } from '@/shared/api/index.server';

import { getOauthSession } from './getOauthSession';

vi.mock('server-only', () => ({}));
vi.mock('@/shared/api/index.server', () => ({ get: vi.fn() }));

const getMock = vi.mocked(get);

afterEach(() => {
  getMock.mockReset();
  vi.useRealTimers();
});

it('세션을 조회해 서비스 이름, 권한 목록, 남은 초를 돌려준다', async () => {
  vi.useFakeTimers({ now: 1_000_000 });
  getMock.mockResolvedValueOnce({
    status: '200 OK',
    code: 200,
    message: 'OK',
    data: {
      serviceName: '급식 알리미',
      expiresAt: 1_000_000 + 583_500,
      requestedScopes: [
        {
          scope: 'datagsm:account_read',
          description: '계정 정보 읽기',
          applicationName: 'DataGSM',
        },
      ],
    },
  });

  await expect(getOauthSession('a b')).resolves.toEqual({
    serviceName: '급식 알리미',
    scopes: [{ id: 'datagsm:account_read', label: '계정 정보 읽기' }],
    remainingSeconds: 583,
  });
  expect(getMock).toHaveBeenCalledWith('/v1/oauth/sessions/a%20b');
});

it('만료 시각이 지났으면 남은 초는 0이다', async () => {
  vi.useFakeTimers({ now: 2_000_000 });
  getMock.mockResolvedValueOnce({
    status: '200 OK',
    code: 200,
    message: 'OK',
    data: { serviceName: 'x', expiresAt: 1_000_000, requestedScopes: [] },
  });

  await expect(getOauthSession('t')).resolves.toMatchObject({ remainingSeconds: 0 });
});
