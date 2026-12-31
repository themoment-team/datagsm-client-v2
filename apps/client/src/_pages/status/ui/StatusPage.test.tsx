import { expect, it, vi } from 'vitest';

import { StatusPage } from './StatusPage';
import { StatusScreen } from './StatusScreen';

const getServerStatuses = vi.hoisted(() => vi.fn());

// 측정은 서버에서 env를 읽고 외부 서버를 호출한다. 단위 테스트에서는 넘기는 값만 확인한다.
vi.mock('next/server', () => ({ connection: () => Promise.resolve() }));
vi.mock('@datagsm/core/widgets/server-status/server', () => ({ getServerStatuses }));
vi.mock('@/shared/config', () => ({ env: {} }));
vi.mock('./StatusScreen', () => ({ StatusScreen: () => null }));

it('측정이 끝나기를 기다리지 않고 화면에 넘긴다', async () => {
  const pending = new Promise(() => {});
  getServerStatuses.mockReturnValue(pending);

  const page = await StatusPage();

  expect(page.type).toBe(StatusScreen);
  expect(page.props).toMatchObject({
    liveStatuses: pending,
    today: expect.stringMatching(/^\d{4}-\d{2}-\d{2}$/),
  });
});
