import { ApiError } from '@datagsm/core/shared/api';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { beforeEach, expect, it, vi } from 'vitest';

import { apiKeyQueries } from '../api/apiKeyQueries';
import { formatLongDate, getApiKeyStatus } from '../lib/apiKeyDisplay';
import type { ApiKey, ApiKeyListParams } from '../model/apiKey';
import { ApiKeysScreen } from './ApiKeysScreen';

const { get, patch, del } = vi.hoisted(() => ({ get: vi.fn(), patch: vi.fn(), del: vi.fn() }));
const toast = vi.hoisted(() => Object.assign(vi.fn(), { error: vi.fn() }));

vi.mock('@/shared/api', () => ({ get, patch, del }));
vi.mock('@datagsm/core/shared/ui/toast', () => ({ toast }));

const DAY = 24 * 60 * 60 * 1000;
// 서버처럼 시간대 표시가 없는 한국 시각으로 적는다.
const koreanTime = (daysFromNow: number) =>
  new Date(Date.now() + daysFromNow * DAY + 9 * 60 * 60 * 1000).toISOString().slice(0, 19);

const createApiKey = (id: number, description: string | null, daysLeft: number): ApiKey => ({
  id,
  apiKey: `7c2d9a4${id}-****-****-****-********d1a2`,
  expiresAt: koreanTime(daysLeft),
  expiresInDays: Math.max(0, Math.floor(daysLeft)),
  scopes: ['student:read', 'club:read'],
  description,
});

// 서버에 남아 있는 키다. 목록 요청은 여기서 거르고 쪽을 잘라 준다.
let stored: ApiKey[];

const ok = <T,>(data: T) => ({ status: '200 OK', code: 200, message: 'OK', data });
const apiError = (status: number) =>
  new ApiError({ status, code: 'ERR_BAD_REQUEST', message: '서버 문구' });

const respondList = async (_url: string, { params }: { params: ApiKeyListParams }) => {
  const { page, size, isExpired } = params;
  const matched = stored.filter(
    (apiKey) => isExpired === undefined || (getApiKeyStatus(apiKey) === 'expired') === isExpired,
  );

  return ok({
    totalPages: Math.ceil(matched.length / size),
    totalElements: matched.length,
    apiKeys: matched.slice(page * size, (page + 1) * size),
  });
};

beforeEach(() => {
  stored = [
    createApiKey(1, '급식 알리미 서버', 30.5),
    createApiKey(2, 'GSM Networking', 5.5),
    createApiKey(3, 'test', -1),
  ];
  for (const mock of [get, patch, del, toast, toast.error]) mock.mockReset();
  get.mockImplementation(respondList);
});

const createQueryClient = () => new QueryClient({ defaultOptions: { queries: { retry: false } } });
const renderScreen = (queryClient = createQueryClient()) => {
  render(
    <QueryClientProvider client={queryClient}>
      <ApiKeysScreen />
    </QueryClientProvider>,
  );

  return { refetchList: () => act(() => queryClient.invalidateQueries()) };
};

const findDetail = (name: string) => screen.findByRole('region', { name });
const select = async (name: string) => {
  fireEvent.click(await screen.findByRole('button', { name }));
  return findDetail(name);
};
const openDialog = async (name: string, action: '기한 연장' | '삭제') => {
  fireEvent.click(within(await select(name)).getByRole('button', { name: action }));
  return screen.findByRole(action === '삭제' ? 'alertdialog' : 'dialog');
};
const typeDays = (dialog: HTMLElement, days: string) =>
  fireEvent.change(within(dialog).getByLabelText('연장 일수'), { target: { value: days } });
const clickIn = (dialog: HTMLElement, name: string) =>
  fireEvent.click(within(dialog).getByRole('button', { name }));

it('목록을 상태와 함께 그리고 첫 키의 상세를 보여 준다', async () => {
  renderScreen();

  const detail = await findDetail('급식 알리미 서버');
  expect(get).toHaveBeenCalledWith('/v1/auth/api-keys', { params: { page: 0, size: 17 } });

  const statuses = screen
    .getAllByRole('row')
    .filter((row) => within(row).queryByRole('button'))
    .map((row) => within(row).getAllByRole('cell').at(-1)?.textContent);
  expect(statuses).toEqual(['사용 중', '만료 임박', '만료됨']);

  expect(screen.getByRole('button', { name: '급식 알리미 서버' })).toHaveAttribute(
    'aria-pressed',
    'true',
  );
  for (const text of ['사용 중', '7c2d9a41-****-****-****-********d1a2', 'student:read']) {
    expect(within(detail).getByText(text)).toBeInTheDocument();
  }
});

it('줄을 누르면 그 키의 상세로 바뀐다', async () => {
  renderScreen();

  const detail = await select('test');

  expect(within(detail).getByText('만료됨')).toBeInTheDocument();
  expect(screen.queryByRole('region', { name: '급식 알리미 서버' })).not.toBeInTheDocument();
});

it('필터를 고르면 그 조건으로 다시 요청하고, 맞는 키가 없으면 알린다', async () => {
  renderScreen();
  await findDetail('급식 알리미 서버');

  fireEvent.change(screen.getByLabelText('만료 여부'), { target: { value: 'true' } });
  await findDetail('test');
  expect(get).toHaveBeenLastCalledWith('/v1/auth/api-keys', {
    params: { isExpired: true, page: 0, size: 17 },
  });

  stored = [];
  fireEvent.change(screen.getByLabelText('갱신 여부'), { target: { value: 'false' } });
  expect(await screen.findByText('조건에 맞는 API 키가 없습니다')).toBeInTheDocument();
  expect(get).toHaveBeenLastCalledWith('/v1/auth/api-keys', {
    params: { isExpired: true, isRenewable: false, page: 0, size: 17 },
  });
});

it('새 필터의 목록을 받는 동안에는 이전 목록의 키를 처리할 수 없다', async () => {
  renderScreen();
  await findDetail('급식 알리미 서버');

  get.mockReturnValue(new Promise(() => {}));
  fireEvent.change(screen.getByLabelText('만료 여부'), { target: { value: 'true' } });

  expect(screen.getByRole('button', { name: '급식 알리미 서버' })).toBeInTheDocument();
  expect(screen.queryByRole('button', { name: '삭제' })).not.toBeInTheDocument();
  expect(screen.queryByRole('button', { name: '기한 연장' })).not.toBeInTheDocument();
});

it('고르지 않고 보던 첫 키도 목록 순서가 바뀌면 그대로 둔다', async () => {
  const { refetchList } = renderScreen();
  await findDetail('급식 알리미 서버');

  stored = [createApiKey(9, '새 키', 30.5), ...stored];
  await refetchList();

  expect(await screen.findByRole('button', { name: '새 키' })).toBeInTheDocument();
  expect(screen.getByRole('region', { name: '급식 알리미 서버' })).toBeInTheDocument();
  expect(screen.getByRole('button', { name: '급식 알리미 서버' })).toHaveAttribute(
    'aria-pressed',
    'true',
  );
});

it('고른 키가 다음 쪽으로 밀려나도 그대로 두고, 연장하면 새 만료일을 보여 준다', async () => {
  stored = Array.from({ length: 17 }, (_, index) => createApiKey(index + 1, `키 ${index + 1}`, 5));
  const { refetchList } = renderScreen();
  await select('키 17');

  stored = [createApiKey(99, '새 키', 30.5), ...stored];
  await refetchList();

  await waitFor(() =>
    expect(screen.queryByRole('button', { name: '키 17' })).not.toBeInTheDocument(),
  );
  const detail = screen.getByRole('region', { name: '키 17' });

  patch.mockResolvedValue(
    ok({ ...createApiKey(17, '키 17', 30.5), expiresAt: '2099-08-19T09:00:00' }),
  );
  fireEvent.click(within(detail).getByRole('button', { name: '기한 연장' }));
  const dialog = await screen.findByRole('dialog');
  typeDays(dialog, '30');
  clickIn(dialog, '연장');
  await screen.findByText('만료 기한을 연장했습니다');
  clickIn(screen.getByRole('dialog'), '확인');

  expect(patch).toHaveBeenCalledWith('/v1/auth/api-keys/17/expiration', { days: 30 });
  expect(within(await findDetail('키 17')).getByText('2099년 8월 19일')).toBeInTheDocument();
});

it('쪽을 넘기면 새 쪽의 첫 키를 보여 준다', async () => {
  stored = Array.from({ length: 18 }, (_, index) => createApiKey(index + 1, `키 ${index + 1}`, 5));
  renderScreen();
  await select('키 2');

  fireEvent.click(screen.getByRole('button', { name: '다음 쪽' }));

  expect(await findDetail('키 18')).toBeInTheDocument();
});

it('한 줄짜리 빈 목록이 캐시에 있어도 높이를 재고 목록을 요청한다', async () => {
  const queryClient = createQueryClient();
  queryClient.setQueryData(apiKeyQueries.list({ page: 0, size: 1 }).queryKey, {
    totalPages: 0,
    totalElements: 0,
    apiKeys: [],
  });
  renderScreen(queryClient);

  expect(await findDetail('급식 알리미 서버')).toBeInTheDocument();
});

it('발급된 키가 없으면 빈 상태를 보여 준다', async () => {
  stored = [];
  renderScreen();

  expect(screen.getByText('목록을 불러오는 중입니다.')).toBeInTheDocument();
  expect(await screen.findByText('발급된 API 키가 없습니다')).toBeInTheDocument();
  expect(screen.getByText('보여 줄 API 키가 없습니다')).toBeInTheDocument();
});

it('불러오지 못하면 알리고 다시 시도할 수 있다', async () => {
  get.mockRejectedValueOnce(apiError(500));
  renderScreen();

  fireEvent.click(await screen.findByRole('button', { name: '다시 시도' }));

  expect(await findDetail('급식 알리미 서버')).toBeInTheDocument();
});

it('일수를 적어야 연장할 수 있고, 연장하면 목록과 상세의 만료일이 바뀐다', async () => {
  const extended = { ...createApiKey(3, 'test', 30.5), expiresAt: '2099-08-19T09:00:00' };
  patch.mockImplementation(async () => {
    stored = stored.map((apiKey) => (apiKey.id === 3 ? extended : apiKey));
    return ok(extended);
  });
  renderScreen();
  const dialog = await openDialog('test', '기한 연장');
  expect(within(dialog).getByText('‘test’ 키의 만료 기한을 연장할까요?')).toBeInTheDocument();
  const submit = within(dialog).getByRole('button', { name: '연장' });
  expect(submit).toBeDisabled();
  typeDays(dialog, '   ');
  expect(submit).toBeDisabled();

  typeDays(dialog, '30');
  fireEvent.click(submit);

  expect(await screen.findByText('만료 기한을 연장했습니다')).toBeInTheDocument();
  expect(screen.getByText('새 만료일은 2099년 8월 19일입니다.')).toBeInTheDocument();
  expect(patch).toHaveBeenCalledWith('/v1/auth/api-keys/3/expiration', { days: 30 });

  clickIn(screen.getByRole('dialog'), '확인');
  const detail = await findDetail('test');
  expect(within(detail).getByText('2099년 8월 19일')).toBeInTheDocument();
  expect(within(detail).getByText('사용 중')).toBeInTheDocument();
  expect(screen.getByRole('cell', { name: '2099.08.19' })).toBeInTheDocument();
});

it('남은 기간보다 짧게 적으면 만료일이 앞당겨진다고 미리 알리고, 완료 창도 연장이라고 하지 않는다', async () => {
  const changed = createApiKey(1, '급식 알리미 서버', 10);
  patch.mockResolvedValue(ok(changed));
  renderScreen();
  const dialog = await openDialog('급식 알리미 서버', '기한 연장');

  typeDays(dialog, '60');
  expect(within(dialog).queryByRole('status')).not.toBeInTheDocument();
  typeDays(dialog, '10');
  expect(within(dialog).getByRole('status')).toHaveTextContent(
    `만료일이 ${formatLongDate(changed.expiresAt)}로 앞당겨집니다.`,
  );

  clickIn(dialog, '연장');

  expect(await screen.findByText('만료일을 변경했습니다')).toBeInTheDocument();
  expect(screen.queryByText('만료 기한을 연장했습니다')).not.toBeInTheDocument();
});

it('갱신 기간이 지난 키는 연장할 수 없고 이유를 알린다', async () => {
  stored = [createApiKey(4, '오래된 키', -16)];
  renderScreen();

  const detail = await findDetail('오래된 키');

  expect(within(detail).getByRole('button', { name: '기한 연장' })).toBeDisabled();
  expect(within(detail).getByRole('button', { name: '삭제' })).toBeEnabled();
  expect(
    within(detail).getByText('갱신 기간(만료 뒤 15일)이 지나 기한을 연장할 수 없습니다.'),
  ).toBeInTheDocument();
});

it.each(['기한 연장', '삭제'] as const)(
  '%s 창에서 ID와 키 값으로 어떤 키인지 확인할 수 있다',
  async (action) => {
    renderScreen();
    const dialog = await openDialog('test', action);

    expect(within(dialog).getByRole('cell', { name: '3' })).toBeInTheDocument();
    expect(
      within(dialog).getByRole('cell', { name: '7c2d9a43-****-****-****-********d1a2' }),
    ).toBeInTheDocument();
  },
);

it('범위를 벗어난 일수는 보내지 않고 칸 아래에 알린다', async () => {
  renderScreen();
  const dialog = await openDialog('test', '기한 연장');

  typeDays(dialog, '366');
  clickIn(dialog, '연장');

  expect(await within(dialog).findByRole('alert')).toHaveTextContent(
    '1~365 사이의 숫자를 입력하세요',
  );
  expect(patch).not.toHaveBeenCalled();
});

it('연장에 실패하면 적은 일수를 남긴 채 알린다', async () => {
  patch.mockRejectedValue(apiError(500));
  renderScreen();
  const dialog = await openDialog('test', '기한 연장');
  typeDays(dialog, '30');
  clickIn(dialog, '연장');

  await waitFor(() =>
    expect(toast.error).toHaveBeenCalledWith('만료 기한을 연장하지 못했습니다', {
      description: '잠시 뒤 다시 시도하세요.',
    }),
  );
  expect(within(dialog).getByLabelText('연장 일수')).toHaveValue('30');
  await waitFor(() => expect(within(dialog).getByRole('button', { name: '연장' })).toBeEnabled());
});

it('갱신 기간이 지나 서버가 지운 키는 창을 닫고 목록에서 뺀다', async () => {
  patch.mockImplementation(async () => {
    stored = stored.filter(({ id }) => id !== 3);
    throw apiError(410);
  });
  renderScreen();
  const dialog = await openDialog('test', '기한 연장');
  typeDays(dialog, '30');
  clickIn(dialog, '연장');

  await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
  expect(toast.error).toHaveBeenCalledWith('서버 문구');
  expect(screen.queryByRole('button', { name: 'test' })).not.toBeInTheDocument();
});

it('삭제는 확인을 거치고, 처리하는 동안 창을 두었다가 끝나면 목록에서 뺀다', async () => {
  let finish = () => {};
  del.mockImplementation(
    () =>
      new Promise((resolve) => {
        finish = () => {
          stored = stored.filter(({ id }) => id !== 3);
          resolve({ status: '200 OK', code: 200, message: 'API 키가 삭제되었습니다.' });
        };
      }),
  );
  renderScreen();
  const dialog = await openDialog('test', '삭제');
  expect(within(dialog).getByText('‘test’ 키를 삭제할까요?')).toBeInTheDocument();
  expect(within(dialog).getByText('삭제된 API 키는 되돌릴 수 없습니다.')).toBeInTheDocument();
  expect(del).not.toHaveBeenCalled();

  clickIn(dialog, '삭제');
  expect(await within(dialog).findByRole('button', { name: '삭제하는 중…' })).toBeDisabled();
  expect(del).toHaveBeenCalledWith('/v1/auth/api-keys/3');

  finish();
  await waitFor(() => expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument());
  expect(toast).toHaveBeenCalledWith('API 키를 삭제했습니다');
  expect(screen.queryByRole('button', { name: 'test' })).not.toBeInTheDocument();
  expect(await findDetail('급식 알리미 서버')).toBeInTheDocument();
});

it('삭제에 실패하면 알리고 키를 남긴다', async () => {
  del.mockRejectedValue(apiError(500));
  renderScreen();
  clickIn(await openDialog('test', '삭제'), '삭제');

  await waitFor(() =>
    expect(toast.error).toHaveBeenCalledWith('API 키를 삭제하지 못했습니다', {
      description: '잠시 뒤 다시 시도하세요.',
    }),
  );
  await waitFor(() => expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument());
  expect(screen.getByRole('button', { name: 'test' })).toBeInTheDocument();
});
