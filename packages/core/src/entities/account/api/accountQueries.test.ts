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
