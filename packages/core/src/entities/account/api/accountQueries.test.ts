import { QueryClient } from '@tanstack/react-query';
import { expect, it, vi } from 'vitest';

import { accountQueries } from './accountQueries';

it('내 계정은 넘겨받은 get으로 조회하고 응답에서 쓰는 값만 준다', async () => {
  const account = { id: 1, email: 'admin@gsm.hs.kr', role: 'ADMIN' };
  const get = vi.fn().mockResolvedValue({
    status: '200 OK',
    code: 200,
    message: 'OK',
    data: { ...account, student: { name: '홍길동' }, projects: [{ id: 1 }] },
  });

  await expect(new QueryClient().fetchQuery(accountQueries.my(get))).resolves.toEqual(account);
  expect(get).toHaveBeenCalledWith('/v1/accounts/my');
});

it('계정 목록은 필터와 쪽을 쿼리로 보내고 응답의 data만 준다', async () => {
  const list = { totalPages: 0, totalElements: 0, accounts: [] };
  const get = vi.fn().mockResolvedValue({ status: '200 OK', code: 200, message: 'OK', data: list });
  const params = {
    page: 1,
    size: 17,
    sortBy: 'CREATED_AT',
    objectType: 'TEACHER',
    status: 'PENDING',
  } as const;

  await expect(new QueryClient().fetchQuery(accountQueries.list(get, params))).resolves.toEqual(
    list,
  );
  expect(get).toHaveBeenCalledWith('/v1/accounts', { params });
});
