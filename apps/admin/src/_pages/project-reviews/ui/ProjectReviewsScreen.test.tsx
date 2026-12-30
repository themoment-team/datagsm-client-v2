import { ApiError } from '@datagsm/core/shared/api';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { beforeEach, expect, it, vi } from 'vitest';

import type { Project, ProjectDeletionRequest, ProjectEditRequest, Student } from '../model/types';
import { ProjectReviewsScreen } from './ProjectReviewsScreen';

const { get, post } = vi.hoisted(() => ({ get: vi.fn(), post: vi.fn() }));
const toast = vi.hoisted(() => Object.assign(vi.fn(), { error: vi.fn() }));

vi.mock('@/shared/api', () => ({ get, post }));
vi.mock('@datagsm/core/shared/ui/toast', () => ({ toast }));

const ok = <T,>(data: T) => ({ status: '200 OK', code: 200, message: 'OK', data });

const student: Student = {
  id: 7,
  name: '김학생',
  email: 's25001@gsm.hs.kr',
  studentNumber: 2101,
  major: 'SW_DEVELOPMENT',
};

const editRequest = (overrides: Partial<ProjectEditRequest>): ProjectEditRequest => ({
  id: 1,
  originalProjectId: null,
  requestedBy: student,
  name: 'GSM 버스',
  description: '버스 도착 시간을 보여 줍니다.',
  startYear: 2026,
  categories: ['TOY_PROJECT'],
  iconUrl: null,
  iconKey: null,
  deploymentUrl: null,
  club: null,
  participants: [student],
  repositories: [],
  techStacks: [],
  requestStatus: 'PENDING',
  rejectReason: null,
  requestedAt: '2026-11-18T14:02:00',
  processedAt: null,
  ...overrides,
});

const deletionRequest: ProjectDeletionRequest = {
  // 신규·수정 신청의 ID와 일부러 겹친다.
  id: 1,
  projectId: 30,
  projectName: '기숙사 점호',
  requestedById: 7,
  requestStatus: 'PENDING',
  rejectReason: null,
  requestedAt: '2026-11-17T18:40:00',
  processedAt: null,
};

const project: Project = {
  ...editRequest({}),
  id: 30,
  name: '기숙사 점호',
  status: 'ACTIVE',
  endYear: null,
};

let edits: ProjectEditRequest[];
let deletions: ProjectDeletionRequest[];

beforeEach(() => {
  edits = [editRequest({}), editRequest({ id: 2, name: '급식 알리미' })];
  deletions = [deletionRequest];
  vi.clearAllMocks();
  get.mockImplementation(
    async (url: string, config?: { params?: { requestStatus?: string; status?: string } }) => {
      const status = config?.params?.requestStatus;
      const page = <T extends { requestStatus: string }>(requests: T[]) => {
        const matched = requests.filter((request) => request.requestStatus === status);
        return ok({ totalPages: 1, totalElements: matched.length, requests: matched });
      };
      if (url === '/v1/projects/requests') return page(edits);
      if (url === '/v1/projects/deletion-requests') return page(deletions);
      const editId = /^\/v1\/projects\/requests\/(\d+)$/.exec(url)?.[1];
      if (editId) return ok(edits.find((request) => request.id === Number(editId)));
      if (/^\/v1\/projects\/deletion-requests\/\d+$/.test(url)) return ok(deletions[0]);
      if (url === '/v1/projects')
        return ok({ totalPages: 1, totalElements: 1, projects: [project] });
      if (url === '/v1/students')
        return ok({ totalPages: 1, totalElements: 1, students: [student] });
      throw new Error(`unexpected ${url}`);
    },
  );
});

const renderScreen = () => {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  render(
    <QueryClientProvider client={queryClient}>
      <ProjectReviewsScreen />
    </QueryClientProvider>,
  );
  // 다른 탭에 다녀왔을 때처럼 화면의 조회를 모두 다시 받는다.
  return { refetch: () => act(() => queryClient.refetchQueries({ type: 'active' })) };
};

const detail = (name: string) => screen.findByRole('region', { name: new RegExp(name) });

it('들어가면 심사 대기 중인 첫 신청의 상세를 보여 주고, 줄을 누르면 그 신청으로 바뀐다', async () => {
  renderScreen();

  expect(await detail('GSM 버스')).toBeInTheDocument();

  fireEvent.click(screen.getByRole('button', { name: /급식 알리미/ }));

  expect(await detail('급식 알리미')).toBeInTheDocument();
});

it('종류를 삭제로 바꾸면 삭제 신청 목록과 상세를 불러온다', async () => {
  renderScreen();
  await detail('GSM 버스');

  fireEvent.change(screen.getByRole('combobox', { name: '종류' }), {
    target: { value: 'deletion' },
  });

  expect(await detail('기숙사 점호')).toBeInTheDocument();
  expect(get).toHaveBeenCalledWith('/v1/projects/deletion-requests/1');
});

it('승인하면 목록에서 빠지고 다음 신청이 선택된다', async () => {
  post.mockImplementation(async () => {
    edits = edits.map((request) =>
      request.id === 1 ? { ...request, requestStatus: 'ACCEPTED' } : request,
    );
    return ok({});
  });
  renderScreen();

  fireEvent.click(within(await detail('GSM 버스')).getByRole('button', { name: '승인' }));
  fireEvent.click(
    within(await screen.findByRole('alertdialog')).getByRole('button', { name: '승인' }),
  );

  expect(await detail('급식 알리미')).toBeInTheDocument();
  expect(post).toHaveBeenCalledWith('/v1/projects/requests/1/accept');
  expect(toast).toHaveBeenCalledOnce();
  await waitFor(() => expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument());
});

it.each([
  ['승인', 'alertdialog', '승인'],
  ['거절', 'dialog', '거절'],
])(
  '%s한 뒤 다시 받기가 모두 실패해도 같은 신청을 또 처리할 수 없다',
  async (action, role, statusLabel) => {
    renderScreen();
    fireEvent.click(within(await detail('GSM 버스')).getByRole('button', { name: action }));
    const dialog = within(await screen.findByRole(role));
    if (action === '거절') {
      fireEvent.change(dialog.getByRole('textbox', { name: '거절 사유' }), {
        target: { value: '저장소가 비공개입니다.' },
      });
    }
    // 처리 직전 확인까지는 되고, 처리한 뒤의 다시 받기만 실패한다.
    post.mockImplementation(async () => {
      get.mockClear();
      get.mockRejectedValue(new ApiError({ status: 500, code: 'ERR_BAD_RESPONSE', message: '' }));
      return ok({});
    });

    fireEvent.click(dialog.getByRole('button', { name: action }));

    await waitFor(() => expect(screen.queryByRole(role)).not.toBeInTheDocument());
    expect(toast).toHaveBeenCalledOnce();
    // 상세와 목록을 실제로 다시 받으려다 실패한 상태다.
    expect(get.mock.calls.map(([url]) => url as string).toSorted()).toEqual([
      '/v1/projects/requests',
      '/v1/projects/requests/1',
    ]);
    const panel = within(await detail('GSM 버스'));
    expect(panel.getByText(statusLabel)).toBeInTheDocument();
    expect(panel.queryByRole('button')).not.toBeInTheDocument();
    expect(screen.getByRole('row', { name: /GSM 버스/ })).toHaveTextContent(statusLabel);
    expect(post).toHaveBeenCalledOnce();
  },
);

it.each([
  ['처음 보여 준 신청', 'GSM 버스', false],
  ['직접 고른 신청', '급식 알리미', true],
])(
  '%s은 목록을 다시 받아 순서가 바뀌거나 빠져도 그대로 보여 준다',
  async (_case, name, isPicked) => {
    const { refetch } = renderScreen();
    await detail('GSM 버스');
    if (isPicked) fireEvent.click(screen.getByRole('button', { name: /급식 알리미/ }));
    await detail(name);

    const listed = edits;
    edits = [editRequest({ id: 9, name: '새로 온 신청' }), ...listed];
    await refetch();
    expect(await screen.findByRole('row', { name: /새로 온 신청/ })).toBeInTheDocument();
    expect(await detail(name)).toBeInTheDocument();

    // 보던 신청이 다음 쪽으로 밀려 목록에 없는 경우. 상세는 계속 받을 수 있다.
    const respond = get.getMockImplementation()!;
    get.mockImplementation(async (url: string, config?: object) =>
      url === '/v1/projects/requests'
        ? ok({ totalPages: 2, totalElements: 18, requests: [edits[0]] })
        : respond(url, config),
    );
    await refetch();
    await waitFor(() =>
      expect(screen.queryByRole('row', { name: new RegExp(name) })).not.toBeInTheDocument(),
    );
    expect(await detail(name)).toBeInTheDocument();
  },
);

it('쪽을 넘기면 새 쪽의 첫 신청을 보여 준다', async () => {
  const nextPage = Promise.withResolvers<void>();
  const respond = get.getMockImplementation()!;
  get.mockImplementation(async (url: string, config?: { params?: { page?: number } }) => {
    if (url !== '/v1/projects/requests') return respond(url, config);
    const page = config?.params?.page ?? 0;
    if (page === 1) await nextPage.promise;
    return ok({ totalPages: 2, totalElements: 18, requests: [edits[page]] });
  });
  renderScreen();
  await detail('GSM 버스');

  fireEvent.click(screen.getByRole('button', { name: '2쪽' }));
  // 새 쪽을 기다리는 동안 이전 쪽의 첫 신청을 다시 고르지 않는다.
  expect(await detail('신청 상세')).toBeInTheDocument();
  await act(async () => nextPage.resolve());

  expect(await detail('급식 알리미')).toBeInTheDocument();
});

it('승인 직전에 다시 신청된 것을 알면 멈추고 새 내용을 보여 준다', async () => {
  renderScreen();
  fireEvent.click(within(await detail('GSM 버스')).getByRole('button', { name: '승인' }));
  const dialog = within(await screen.findByRole('alertdialog'));
  edits = [
    editRequest({ id: 2, name: '급식 알리미' }),
    editRequest({ name: 'GSM 버스 개정', requestedAt: '2026-11-18T15:30:00' }),
  ];

  fireEvent.click(dialog.getByRole('button', { name: '승인' }));

  const panel = within(await detail('GSM 버스 개정'));
  await waitFor(() => expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument());
  expect(post).not.toHaveBeenCalled();
  expect(toast.error).toHaveBeenCalledExactlyOnceWith(
    '신청 내용이 바뀌었습니다',
    expect.anything(),
  );
  expect(panel.getByText(/보는 동안 학생이 다시 신청해/)).toBeInTheDocument();

  // 새 내용을 보고 다시 누르면 처리된다.
  post.mockResolvedValue(ok({}));
  fireEvent.click(panel.getByRole('button', { name: '승인' }));
  fireEvent.click(
    within(await screen.findByRole('alertdialog')).getByRole('button', { name: '승인' }),
  );
  await waitFor(() => expect(post).toHaveBeenCalledOnce());
});

it('사라진 신청을 처리하면 알리고 목록을 다시 받아 다음 신청으로 옮긴다', async () => {
  renderScreen();
  fireEvent.click(within(await detail('GSM 버스')).getByRole('button', { name: '승인' }));
  const dialog = within(await screen.findByRole('alertdialog'));
  edits = edits.slice(1);
  const respond = get.getMockImplementation()!;
  get.mockImplementation(async (url: string, config?: object) => {
    if (url === '/v1/projects/requests/1')
      throw new ApiError({ status: 404, code: 'ERR_BAD_REQUEST', message: '' });
    return respond(url, config);
  });

  fireEvent.click(dialog.getByRole('button', { name: '승인' }));

  expect(await detail('급식 알리미')).toBeInTheDocument();
  expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument();
  expect(toast.error).toHaveBeenCalledExactlyOnceWith('신청을 찾을 수 없습니다', expect.anything());
  expect(screen.queryByRole('row', { name: /GSM 버스/ })).not.toBeInTheDocument();
});

it('신청이 없으면 안내만 보여 주고 상세를 부르지 않는다', async () => {
  edits = [];
  renderScreen();

  expect(await screen.findByText('심사 대기 중인 신청이 없습니다')).toBeInTheDocument();
  expect(
    screen.getByText('학생이 프로젝트 등록·수정을 신청하면 여기에 보입니다.'),
  ).toBeInTheDocument();
  expect(get).toHaveBeenCalledOnce();
});

it('목록을 불러오지 못하면 다시 시도할 수 있다', async () => {
  get.mockRejectedValueOnce(new ApiError({ status: 500, code: 'ERR_BAD_RESPONSE', message: '' }));
  renderScreen();

  fireEvent.click(await screen.findByRole('button', { name: '다시 시도' }));

  expect(await detail('GSM 버스')).toBeInTheDocument();
});
