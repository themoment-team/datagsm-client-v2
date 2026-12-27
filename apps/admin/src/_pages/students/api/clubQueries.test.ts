import { QueryClient } from '@tanstack/react-query';
import { expect, it, vi } from 'vitest';

import { clubQueries } from './clubQueries';

const { get } = vi.hoisted(() => ({ get: vi.fn() }));

vi.mock('@/shared/api', () => ({ get }));

it('동아리 목록은 필터와 쪽을 쿼리로 보내고 응답의 data만 준다', async () => {
  const list = { totalPages: 0, totalElements: 0, clubs: [] };
  get.mockResolvedValue({ status: '200 OK', code: 200, message: 'OK', data: list });
  const params = { page: 0, size: 1000, sortBy: 'NAME', clubStatus: 'ACTIVE' } as const;

  await expect(new QueryClient().fetchQuery(clubQueries.list(params))).resolves.toEqual(list);
  expect(get).toHaveBeenCalledWith('/v1/clubs', { params });
});
