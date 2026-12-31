import { type Account, accountQueries } from '@datagsm/core/entities/account';
import { ApiError } from '@datagsm/core/shared/api';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { beforeEach, expect, it, vi } from 'vitest';

import { TeacherApprovalsScreen } from './TeacherApprovalsScreen';

const { get, patch, del } = vi.hoisted(() => ({ get: vi.fn(), patch: vi.fn(), del: vi.fn() }));
const toast = vi.hoisted(() => Object.assign(vi.fn(), { error: vi.fn() }));

vi.mock('@/shared/api', () => ({ get, patch, del }));
vi.mock('@datagsm/core/shared/ui/toast', () => ({ toast }));

const teacherAccount = (
  id: number,
  name: string,
  overrides: Partial<Account> = {},
  teacher: Partial<NonNullable<Account['teacher']>> = {},
): Account => ({
  id,
  email: `teacher${id}@example.com`,
  role: 'USER',
  status: 'PENDING',
  objectType: 'TEACHER',
  teacher: { id: 100 + id, name, department: 'MEISTER', description: null, ...teacher },
  createdAt: '2026-08-02T09:00:00',
  ...overrides,
});

const first = teacherAccount(1, '가나다', {}, { description: '1학년 담임' });
const second = teacherAccount(
  2,
  '라마바',
  { createdAt: '2026-11-15T23:30:00' },
  { department: 'ADMINISTRATION', description: '행정실 담당' },
);

// 서버에 남아 있는 승인 대기 신청이다. 목록 요청은 여기서 쪽을 잘라 준다.
let pending: Account[];

const apiError = (status: number) =>
  new ApiError({ status, code: 'ERR_BAD_REQUEST', message: '서버 문구' });
const remove = (id: number) => {
  pending = pending.filter((account) => account.id !== id);
};

beforeEach(() => {
  pending = [first, second];
  for (const mock of [get, patch, del, toast, toast.error]) mock.mockReset();
  get.mockImplementation(
    async (url: string, { params }: { params: { page: number; size: number } }) => {
      if (url !== '/v1/accounts') throw new Error(`unexpected ${url}`);
      const { page, size } = params;
      return {
        status: '200 OK',
        code: 200,
        message: 'OK',
        data: {
          totalPages: Math.ceil(pending.length / size),
          totalElements: pending.length,
          accounts: pending.slice(page * size, (page + 1) * size),
        },
      };
    },
  );
});

const renderScreen = () => {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  render(
    <QueryClientProvider client={queryClient}>
      <TeacherApprovalsScreen />
    </QueryClientProvider>,
  );
  return queryClient;
};

const findDetail = (name: string) => screen.findByRole('region', { name });
const rowButton = (account: Account) => screen.getByRole('button', { name: account.email });
const queryRowButton = (account: Account) =>
  screen.queryByRole('button', { name: account.email, hidden: true });

const openConfirm = async (name: string, action: '승인' | '거절') => {
  fireEvent.click(within(await findDetail(name)).getByRole('button', { name: action }));
  return screen.findByRole('alertdialog');
};

const waitForDialogToClose = () =>
  waitFor(() => expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument());

const decisions = [
  {
    action: '승인',
    pendingLabel: '승인하는 중…',
    request: patch,
    otherRequest: del,
    title: '가나다 님의 선생님 역할을 승인할까요?',
    body: [`승인하면 ${first.email} 계정으로 로그인할 수 있습니다.`],
    success: '선생님 역할을 승인했습니다',
  },
  {
    action: '거절',
    pendingLabel: '거절하는 중…',
    request: del,
    otherRequest: patch,
    title: '가나다 님의 요청을 거절할까요?',
    body: [
      '계정과 선생님 정보가 삭제됩니다. 같은 이메일로 다시 가입할 수 있습니다.',
      '거절하면 되돌릴 수 없습니다.',
    ],
    success: '요청을 거절했습니다',
  },
] as const;

it('승인 대기 중인 선생님만 요청해 표로 그리고 첫 신청의 상세를 보여 준다', async () => {
  renderScreen();

  const detail = await findDetail('가나다');
  expect(get).toHaveBeenCalledTimes(1);
  expect(get).toHaveBeenCalledWith('/v1/accounts', {
    params: { objectType: 'TEACHER', status: 'PENDING', sortBy: 'ID', page: 0, size: 17 },
  });

  expect(screen.getByRole('heading', { level: 1, name: '선생님 역할 승인' })).toBeInTheDocument();
  const list = screen.getByRole('region', { name: '선생님 역할 승인' });
  expect(
    within(list)
      .getAllByRole('columnheader')
      .map((cell) => cell.textContent),
  ).toEqual(['이메일', '성함', '소속 부서', '설명', '신청일']);
  const rows = within(list)
    .getAllByRole('row')
    .slice(1)
    .map((row) =>
      within(row)
        .getAllByRole('cell')
        .map((cell) => cell.textContent),
    );
  expect(rows).toEqual([
    [first.email, '가나다', '마이스터부', '1학년 담임', '2026.08.02'],
    [second.email, '라마바', '행정실', '행정실 담당', '2026.11.15'],
  ]);

  expect(rowButton(first)).toHaveAttribute('aria-pressed', 'true');
  expect(rowButton(second)).toHaveAttribute('aria-pressed', 'false');
  expect(within(detail).getByRole('heading', { name: '가나다' })).toBeInTheDocument();
  for (const text of ['승인 대기', first.email, '마이스터부', '1학년 담임', '2026년 8월 2일']) {
    expect(within(detail).getByText(text)).toBeInTheDocument();
  }
});

it('다른 줄을 누르면 그 신청의 상세로 바뀐다', async () => {
  renderScreen();
  await findDetail('가나다');

  fireEvent.click(rowButton(second));

  const detail = await findDetail('라마바');
  expect(within(detail).getByText('2026년 11월 15일')).toBeInTheDocument();
  expect(screen.queryByRole('region', { name: '가나다' })).not.toBeInTheDocument();
  expect(rowButton(second)).toHaveAttribute('aria-pressed', 'true');
  expect(rowButton(first)).toHaveAttribute('aria-pressed', 'false');
});

it.each(decisions)(
  '$action: 확인하면 처리하는 동안 창을 두고, 끝나면 알린 뒤 다음 신청을 고른다',
  async ({ action, pendingLabel, request, otherRequest, title, body, success }) => {
    let finish = () => {};
    request.mockImplementation(
      () =>
        new Promise<void>((resolve) => {
          finish = () => {
            remove(first.id);
            resolve();
          };
        }),
    );
    renderScreen();
    const dialog = await openConfirm('가나다', action);
    expect(dialog).toHaveAccessibleName(title);
    for (const text of body) expect(within(dialog).getByText(text)).toBeInTheDocument();
    expect(request).not.toHaveBeenCalled();

    fireEvent.click(within(dialog).getByRole('button', { name: action }));

    expect(await within(dialog).findByRole('button', { name: pendingLabel })).toBeDisabled();
    expect(within(dialog).getByRole('button', { name: '취소' })).toBeDisabled();
    expect(request).toHaveBeenCalledExactlyOnceWith(`/v1/accounts/${first.id}/approval`);
    expect(otherRequest).not.toHaveBeenCalled();
    expect(toast).not.toHaveBeenCalled();

    finish();
    await waitForDialogToClose();

    expect(toast.mock.calls.map(([message]) => message)).toEqual([success]);
    expect(toast.error).not.toHaveBeenCalled();
    expect(await findDetail('라마바')).toBeInTheDocument();
    expect(queryRowButton(first)).not.toBeInTheDocument();
    expect(rowButton(second)).toHaveAttribute('aria-pressed', 'true');
  },
);

it.each(decisions)('$action: 확인 창을 취소하면 요청하지 않고 닫는다', async ({ action }) => {
  renderScreen();
  const dialog = await openConfirm('가나다', action);

  fireEvent.click(within(dialog).getByRole('button', { name: '취소' }));

  await waitForDialogToClose();
  expect(patch).not.toHaveBeenCalled();
  expect(del).not.toHaveBeenCalled();
  expect(rowButton(first)).toHaveAttribute('aria-pressed', 'true');
});

it.each([
  { action: '승인', request: patch, status: 409 },
  { action: '거절', request: del, status: 404 },
] as const)(
  '이미 처리된 신청($action, $status)이면 알리고 목록을 다시 받는다',
  async ({ action, request, status }) => {
    request.mockImplementation(async () => {
      remove(first.id);
      throw apiError(status);
    });
    renderScreen();
    const dialog = await openConfirm('가나다', action);

    fireEvent.click(within(dialog).getByRole('button', { name: action }));

    await waitForDialogToClose();
    expect(toast.error.mock.calls.map(([message]) => message)).toEqual(['이미 처리된 요청입니다']);
    expect(toast).not.toHaveBeenCalled();
    expect(await findDetail('라마바')).toBeInTheDocument();
    expect(queryRowButton(first)).not.toBeInTheDocument();
  },
);

it.each(decisions)('$action: 실패하면 알리고 신청을 목록에 남긴다', async ({ action, request }) => {
  request.mockRejectedValue(apiError(500));
  renderScreen();
  const dialog = await openConfirm('가나다', action);

  fireEvent.click(within(dialog).getByRole('button', { name: action }));

  await waitFor(() =>
    expect(toast.error).toHaveBeenCalledExactlyOnceWith('요청을 처리하지 못했습니다', {
      description: '잠시 뒤 다시 시도하세요.',
    }),
  );
  expect(toast).not.toHaveBeenCalled();
  expect(queryRowButton(first)).toHaveAttribute('aria-pressed', 'true');
});

it.each([
  { action: '승인', request: patch, status: 400 },
  { action: '거절', request: del, status: 400 },
] as const)(
  '$action: 요청이 잘못됐으면($status) 서버 문구로 알리고 신청을 목록에 남긴다',
  async ({ action, request, status }) => {
    request.mockRejectedValue(apiError(status));
    renderScreen();
    const dialog = await openConfirm('가나다', action);

    fireEvent.click(within(dialog).getByRole('button', { name: action }));

    await waitFor(() => expect(toast.error).toHaveBeenCalledExactlyOnceWith('서버 문구'));
    expect(toast).not.toHaveBeenCalled();
    expect(queryRowButton(first)).toHaveAttribute('aria-pressed', 'true');
  },
);

it.each([
  { result: '승인한', error: null },
  { result: '이미 처리된', error: apiError(409) },
])('$result 신청은 목록을 다시 받지 못해도 목록에서 빠진다', async ({ error }) => {
  patch.mockImplementation(async () => {
    get.mockRejectedValue(apiError(500));
    if (error) throw error;
  });
  renderScreen();
  const dialog = await openConfirm('가나다', '승인');

  fireEvent.click(within(dialog).getByRole('button', { name: '승인' }));

  await waitForDialogToClose();
  expect(get).toHaveBeenCalledTimes(2);
  expect(await findDetail('라마바')).toBeInTheDocument();
  expect(queryRowButton(first)).not.toBeInTheDocument();
});

it('처리가 끝나면 목록을 다시 받는 동안 기다리지 않고 창을 닫는다', async () => {
  patch.mockImplementation(async () => {
    get.mockReturnValue(new Promise(() => {}));
  });
  renderScreen();
  const dialog = await openConfirm('가나다', '승인');

  fireEvent.click(within(dialog).getByRole('button', { name: '승인' }));

  await waitForDialogToClose();
  expect(get).toHaveBeenCalledTimes(2);
  expect(toast).toHaveBeenCalledExactlyOnceWith('선생님 역할을 승인했습니다');
  expect(await findDetail('라마바')).toBeInTheDocument();
});

it('서버가 처리했는데 응답만 끊기면 실패로 알리고 목록을 다시 받아 처리된 신청을 뺀다', async () => {
  patch.mockImplementation(async () => {
    remove(first.id);
    throw new ApiError({ status: 0, code: 'ECONNABORTED', message: 'timeout' });
  });
  renderScreen();
  const dialog = await openConfirm('가나다', '승인');

  fireEvent.click(within(dialog).getByRole('button', { name: '승인' }));

  await waitForDialogToClose();
  expect(toast.error.mock.calls.map(([message]) => message)).toEqual([
    '요청을 처리하지 못했습니다',
  ]);
  expect(await findDetail('라마바')).toBeInTheDocument();
  expect(queryRowButton(first)).not.toBeInTheDocument();
});

it('창이 열린 사이 목록이 바뀌어도 처음 연 사람의 이름을 닫힐 때까지 두고 그 사람의 id로 요청한다', async () => {
  let finish = () => {};
  patch.mockReturnValue(new Promise<void>((resolve) => (finish = resolve)));
  const title = '가나다 님의 선생님 역할을 승인할까요?';
  const queryClient = renderScreen();
  const dialog = await openConfirm('가나다', '승인');

  // 창 뒤의 목록에서는 이미 다음 신청이 골라져 있다.
  remove(first.id);
  await act(() => queryClient.invalidateQueries({ queryKey: accountQueries.lists() }));
  await waitFor(() => expect(queryRowButton(second)).toHaveAttribute('aria-pressed', 'true'));
  expect(queryRowButton(first)).not.toBeInTheDocument();
  expect(dialog).toHaveAccessibleName(title);

  fireEvent.click(within(dialog).getByRole('button', { name: '승인' }));

  await within(dialog).findByRole('button', { name: '승인하는 중…' });
  expect(dialog).toHaveAccessibleName(title);
  expect(within(dialog).getByText(new RegExp(first.email))).toBeInTheDocument();
  finish();
  await waitForDialogToClose();
  expect(patch).toHaveBeenCalledExactlyOnceWith(`/v1/accounts/${first.id}/approval`);
});

it('마지막 신청을 처리하면 빈 상태를 보여 준다', async () => {
  pending = [first];
  patch.mockImplementation(async () => remove(first.id));
  renderScreen();
  const dialog = await openConfirm('가나다', '승인');

  fireEvent.click(within(dialog).getByRole('button', { name: '승인' }));

  expect(await screen.findByText('승인 대기 중인 요청이 없습니다')).toBeInTheDocument();
  expect(screen.getByText('선생님 역할을 요청하면 여기에 보입니다.')).toBeInTheDocument();
  await waitForDialogToClose();
  expect(screen.queryByRole('button', { name: '승인' })).not.toBeInTheDocument();
});

it('마지막 쪽의 신청을 모두 처리하면 앞쪽으로 옮겨 첫 신청을 고른다', async () => {
  pending = Array.from({ length: 18 }, (_, index) =>
    teacherAccount(index + 1, `선생님${index + 1}`),
  );
  patch.mockImplementation(async () => remove(18));
  renderScreen();
  await findDetail('선생님1');

  fireEvent.click(screen.getByRole('button', { name: '다음 쪽' }));
  const dialog = await openConfirm('선생님18', '승인');
  expect(get).toHaveBeenLastCalledWith('/v1/accounts', {
    params: expect.objectContaining({ page: 1, size: 17 }),
  });
  fireEvent.click(within(dialog).getByRole('button', { name: '승인' }));

  await waitForDialogToClose();
  expect(await findDetail('선생님1')).toBeInTheDocument();
  expect(screen.getByRole('button', { name: '1쪽' })).toHaveAttribute('aria-current', 'page');
});

it('마지막 쪽의 신청을 모두 처리하면 목록을 다시 받지 못해도 앞쪽으로 옮긴다', async () => {
  pending = Array.from({ length: 18 }, (_, index) =>
    teacherAccount(index + 1, `선생님${index + 1}`),
  );
  patch.mockImplementation(async () => {
    get.mockRejectedValue(apiError(500));
  });
  renderScreen();
  await findDetail('선생님1');
  fireEvent.click(screen.getByRole('button', { name: '다음 쪽' }));
  const dialog = await openConfirm('선생님18', '승인');

  fireEvent.click(within(dialog).getByRole('button', { name: '승인' }));

  await waitForDialogToClose();
  expect(await findDetail('선생님1')).toBeInTheDocument();
  expect(screen.getByRole('button', { name: '1쪽' })).toHaveAttribute('aria-current', 'page');
});

it('다음 쪽을 받는 동안에는 이전 쪽의 신청을 승인·거절할 수 없다', async () => {
  pending = Array.from({ length: 18 }, (_, index) =>
    teacherAccount(index + 1, `선생님${index + 1}`),
  );
  renderScreen();
  await findDetail('선생님1');
  const respond = get.getMockImplementation()!;
  let release = () => {};
  const released = new Promise<void>((resolve) => (release = resolve));
  get.mockImplementation(async (...args) => {
    await released;
    return respond(...args);
  });

  fireEvent.click(screen.getByRole('button', { name: '다음 쪽' }));

  const previous = await findDetail('선생님1');
  for (const name of ['승인', '거절']) {
    const button = within(previous).getByRole('button', { name });
    expect(button).toBeDisabled();
    fireEvent.click(button);
  }
  expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument();

  release();
  const next = await findDetail('선생님18');
  for (const name of ['승인', '거절']) {
    expect(within(next).getByRole('button', { name })).toBeEnabled();
  }
});

it('불러오는 동안 알리고 승인 버튼을 두지 않는다', async () => {
  const respond = get.getMockImplementation()!;
  let release = () => {};
  const released = new Promise<void>((resolve) => (release = resolve));
  get.mockImplementation(async (...args) => {
    await released;
    return respond(...args);
  });
  renderScreen();

  await waitFor(() => expect(get).toHaveBeenCalled());
  expect(screen.getByRole('status')).toBeInTheDocument();
  expect(screen.queryByRole('button', { name: '승인' })).not.toBeInTheDocument();

  release();
  expect(await findDetail('가나다')).toBeInTheDocument();
  expect(screen.queryByRole('status')).not.toBeInTheDocument();
});

it('목록을 불러오지 못하면 알리고 다시 시도할 수 있다', async () => {
  get.mockRejectedValueOnce(apiError(500));
  renderScreen();

  expect(await screen.findByText('신청 목록을 불러오지 못했습니다')).toBeInTheDocument();
  expect(screen.queryByText('승인 대기 중인 요청이 없습니다')).not.toBeInTheDocument();
  expect(screen.queryByRole('button', { name: '승인' })).not.toBeInTheDocument();

  fireEvent.click(screen.getByRole('button', { name: '다시 시도' }));

  expect(await findDetail('가나다')).toBeInTheDocument();
  expect(screen.queryByText('신청 목록을 불러오지 못했습니다')).not.toBeInTheDocument();
});

it('선생님 정보·설명·신청일이 없으면 그 자리를 —로 채운다', async () => {
  const noTeacher = teacherAccount(3, '', { teacher: null, createdAt: null });
  const noDescription = teacherAccount(4, '사아자');
  pending = [noTeacher, noDescription];
  renderScreen();

  await screen.findByRole('button', { name: noTeacher.email });
  const cellsOf = (account: Account) =>
    within(rowButton(account).closest('tr')!)
      .getAllByRole('cell')
      .map((cell) => cell.textContent);
  // 성함(둘째 칸)에 무엇을 대신 보일지는 여기서 정하지 않는다.
  expect(cellsOf(noTeacher).slice(2)).toEqual(['—', '—', '—']);
  expect(cellsOf(noDescription)).toEqual([
    noDescription.email,
    '사아자',
    '마이스터부',
    '—',
    '2026.08.02',
  ]);

  const detail = screen.getByRole('button', { name: '승인' }).closest('section')!;
  expect(within(detail).getAllByText('—')).toHaveLength(3);
});
