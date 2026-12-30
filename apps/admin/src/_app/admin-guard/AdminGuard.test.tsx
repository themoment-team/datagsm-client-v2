import { ApiError } from '@datagsm/core/shared/api';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, expect, it, vi } from 'vitest';

import { AdminGuard } from './AdminGuard';

const { get } = vi.hoisted(() => ({ get: vi.fn() }));

vi.mock('@/shared/api', () => ({ get }));
// WebGL 배경은 jsdom에서 그릴 수 없고 이 테스트와 상관없다.
vi.mock('@datagsm/core/shared/ui/iridescence-background', () => ({
  IridescenceBackground: () => null,
}));

const ok = (role: string) => ({
  status: '200 OK',
  code: 200,
  message: 'OK',
  data: { id: 1, email: 'user@gsm.hs.kr', role },
});

const renderGuard = () =>
  render(
    <QueryClientProvider
      client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}
    >
      <AdminGuard
        idpLogoutUrl="https://oauth.example.com/v1/oauth/logout"
        statusUrl="https://status.example.com"
      >
        <p>관리자 화면</p>
      </AdminGuard>
    </QueryClientProvider>,
  );

beforeEach(() => {
  get.mockReset();
});

it.each(['ADMIN', 'ROOT'])('%s 계정이면 화면을 보여 준다', async (role) => {
  get.mockResolvedValue(ok(role));
  renderGuard();

  expect(await screen.findByText('관리자 화면')).toBeInTheDocument();
});

it('관리자가 아니면 화면 대신 안내와 다른 계정으로 로그인 버튼을 보여 준다', async () => {
  get.mockResolvedValue(ok('USER'));
  renderGuard();

  expect(
    await screen.findByRole('heading', { level: 1, name: '접근 권한이 없습니다' }),
  ).toBeInTheDocument();
  expect(screen.queryByText('관리자 화면')).not.toBeInTheDocument();
  expect(
    screen.getByRole('button', { name: '다른 계정으로 로그인' }).closest('form'),
  ).toHaveAttribute('action', '/api/logout');
});

it('확인하는 동안에는 화면도 안내도 보여 주지 않는다', () => {
  get.mockReturnValue(new Promise(() => {}));
  renderGuard();

  expect(screen.getByRole('status')).toHaveTextContent('계정을 확인하는 중입니다.');
  expect(screen.queryByText('관리자 화면')).not.toBeInTheDocument();
  expect(screen.queryByRole('heading')).not.toBeInTheDocument();
});

it('조회에 실패하면 서버 상태 링크와 다시 시도를 보여 주고, 다시 시도하는 동안에도 창을 유지한다', async () => {
  get.mockRejectedValueOnce(
    new ApiError({ status: 500, code: 'ERR_BAD_RESPONSE', message: '서버 오류' }),
  );
  renderGuard();

  const title = { level: 1, name: '계정 정보를 불러오지 못했습니다' };
  expect(await screen.findByRole('heading', title)).toBeInTheDocument();
  expect(screen.queryByText('관리자 화면')).not.toBeInTheDocument();
  expect(screen.getByRole('link', { name: '서버 상태 확인' })).toHaveAttribute(
    'href',
    'https://status.example.com',
  );

  const { promise, resolve } = Promise.withResolvers<ReturnType<typeof ok>>();
  get.mockReturnValueOnce(promise);
  fireEvent.click(screen.getByRole('button', { name: '다시 시도' }));

  await waitFor(() => expect(screen.getByRole('button', { name: '다시 시도' })).toBeDisabled());
  expect(screen.getByRole('heading', title)).toBeInTheDocument();

  resolve(ok('ADMIN'));
  expect(await screen.findByText('관리자 화면')).toBeInTheDocument();
});
