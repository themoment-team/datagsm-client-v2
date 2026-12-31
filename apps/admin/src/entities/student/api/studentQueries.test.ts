import { QueryClient } from '@tanstack/react-query';
import { expect, it, vi } from 'vitest';

import { studentQueries } from './studentQueries';

const { get } = vi.hoisted(() => ({ get: vi.fn() }));

vi.mock('@/shared/api', () => ({ get }));

it('학생 목록은 필터와 쪽을 쿼리로 보내고 응답의 data만 준다', async () => {
  const list = { totalPages: 0, totalElements: 0, students: [] };
  get.mockResolvedValue({ status: '200 OK', code: 200, message: 'OK', data: list });
  const params = { page: 1, size: 17, sortBy: 'STUDENT_NUMBER', grade: 2 } as const;

  await expect(new QueryClient().fetchQuery(studentQueries.list(params))).resolves.toEqual(list);
  expect(get).toHaveBeenCalledWith('/v1/students', { params });
});
