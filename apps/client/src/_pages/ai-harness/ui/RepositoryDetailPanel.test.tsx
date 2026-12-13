import { ApiError } from '@datagsm/core/shared/api';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, expect, it, vi } from 'vitest';

import { SYNC_POLL_INTERVAL } from '../api/harnessRepositoryQueries';
import type { HarnessRepositoryDetail, HarnessSyncRunState } from '../model/types';
import { RepositoryDetailPanel } from './RepositoryDetailPanel';

const get = vi.hoisted(() => vi.fn());
const post = vi.hoisted(() => vi.fn());
const toast = vi.hoisted(() => Object.assign(vi.fn(), { error: vi.fn() }));

vi.mock('@/shared/api', () => ({ get, post }));
vi.mock('@datagsm/core/shared/ui/toast', () => ({ toast }));

const ok = <T,>(data: T) => ({ status: '200 OK', code: 200, message: 'OK', data });

const repository = (installed: boolean) => ({
  owner: 'themoment-team',
  repo: 'datagsm-server',
  fullName: 'themoment-team/datagsm-server',
  url: 'https://github.com/themoment-team/datagsm-server',
  supported: true,
  installed,
  enabled: installed ? true : null,
  projects: [{ id: 1, name: 'DataGSM' }],
});

const list = (installed: boolean) =>
  ok({ totalElements: 1, repositories: [repository(installed)] });

const detail: HarnessRepositoryDetail = {
  owner: 'themoment-team',
  repo: 'datagsm-server',
  fullName: 'themoment-team/datagsm-server',
  defaultBranch: 'master',
  configSource: 'groups: []\n',
  config: {
    enabled: true,
    groups: [],
    usesDefaultGroups: false,
    baseBranch: 'develop',
    branchPrefix: null,
    language: 'ko',
    prLabel: null,
  },
  items: [
    {
      id: 'claude/skills/git-commit',
      domain: 'COMMON',
      groups: ['claude'],
      selected: true,
      pinnedVersion: null,
      availableVersions: [],
    },
    {
      id: 'claude/agents/reviewer',
      domain: 'COMMON',
      groups: ['claude'],
      selected: false,
      pinnedVersion: null,
      availableVersions: [],
    },
  ],
  staleOverrideIds: [],
  openConfigPullRequest: null,
  recentSyncPullRequests: [
    {
      number: 294,
      title: 'AI Harness 동기화',
      url: 'https://github.com/themoment-team/datagsm-server/pull/294',
      state: 'MERGED',
      headBranch: 'harness-sync/develop',
      baseBranch: 'develop',
      createdAt: '2026-11-17T05:00:00Z',
      updatedAt: '2026-11-17T05:20:00Z',
      mergedAt: '2026-11-17T05:20:00Z',
    },
  ],
  latestSyncRun: null,
};

const renderPanel = (owner = 'themoment-team', repo = 'datagsm-server') =>
  render(
    <QueryClientProvider
      client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}
    >
      <RepositoryDetailPanel owner={owner} repo={repo} projectsUrl="/projects" />
    </QueryClientProvider>,
  );

const installedDetail = (overrides: Partial<HarnessRepositoryDetail> = {}) =>
  get.mockImplementation((url: string) =>
    Promise.resolve(
      url === '/v1/harness/repositories' ? list(true) : ok({ ...detail, ...overrides }),
    ),
  );

beforeEach(() => {
  get.mockReset();
  post.mockReset();
  toast.mockReset();
  toast.error.mockReset();
});

it('설치된 저장소는 상세 정보·받는 항목·최근 동기화 PR을 보여 준다', async () => {
  get.mockImplementation((url: string) =>
    Promise.resolve(url === '/v1/harness/repositories' ? list(true) : ok(detail)),
  );

  renderPanel();

  expect(await screen.findByText('켜짐')).toBeInTheDocument();
  expect(
    screen.getByRole('cell', { name: 'github.com/themoment-team/datagsm-server' }),
  ).toBeInTheDocument();
  expect(screen.getByRole('cell', { name: 'develop' })).toBeInTheDocument();
  expect(screen.getByRole('cell', { name: '고정 선택' })).toBeInTheDocument();
  expect(screen.getByRole('cell', { name: '11월 17일 14:20' })).toBeInTheDocument();
  expect(screen.getByRole('heading', { name: '받는 항목 1개' })).toBeInTheDocument();
  expect(screen.getByRole('link', { name: 'AI Harness 동기화' })).toHaveAttribute(
    'href',
    'https://github.com/themoment-team/datagsm-server/pull/294',
  );
  expect(screen.getByRole('button', { name: '설정 바꾸기' })).toBeEnabled();
});

it('sync.yml 형식이 잘못되면 경고를 보여 주고 설정을 바꾸지 못하게 한다', async () => {
  get.mockImplementation((url: string) =>
    url === '/v1/harness/repositories'
      ? Promise.resolve(list(true))
      : Promise.reject(
          new ApiError({ status: 422, code: 'ERR_BAD_REQUEST', message: '형식 오류' }),
        ),
  );

  renderPanel();

  expect(await screen.findByText(/형식이 올바르지 않습니다/)).toBeInTheDocument();
  expect(screen.getByRole('button', { name: '설정 바꾸기' })).toBeDisabled();
});

it('설치 전 저장소는 설치 확인으로 목록을 다시 불러와 결과를 알린다', async () => {
  get.mockResolvedValue(list(false));

  renderPanel();

  expect(await screen.findByText('설치 전')).toBeInTheDocument();
  const check = screen.getByRole('button', { name: '설치 확인' });
  await waitFor(() => expect(check).toBeEnabled());
  const callsBeforeCheck = get.mock.calls.length;
  fireEvent.click(check);

  await waitFor(() =>
    expect(toast.error).toHaveBeenCalledWith('GitHub App이 아직 설치되지 않았습니다', {
      description: '저장소 관리자에게 설치를 요청하세요.',
    }),
  );
  expect(get).toHaveBeenCalledTimes(callsBeforeCheck + 1);
});

it('설치 확인에서 목록을 다시 불러오지 못해도 보던 목록과 상세를 그대로 두고 토스트로 알린다', async () => {
  get.mockResolvedValue(list(false));

  renderPanel();

  expect(await screen.findByText('설치 전')).toBeInTheDocument();
  const check = screen.getByRole('button', { name: '설치 확인' });
  await waitFor(() => expect(check).toBeEnabled());
  get.mockRejectedValue(
    new ApiError({ status: 500, code: 'ERR_BAD_RESPONSE', message: '서버 오류' }),
  );
  fireEvent.click(check);

  await waitFor(() => expect(toast.error).toHaveBeenCalled());
  expect(screen.getByText('설치 전')).toBeInTheDocument();
  expect(screen.queryByText('설정을 불러오지 못했습니다')).not.toBeInTheDocument();
});

it('상세를 다시 읽다 실패해도 받은 상세를 그대로 보여 준다', async () => {
  vi.useFakeTimers({ shouldAdvanceTime: true });
  installedDetail({
    latestSyncRun: {
      requestedAt: '2026-12-09T01:00:00Z',
      state: 'IN_PROGRESS',
      url: 'https://github.com/themoment-team/datagsm-server/actions/runs/1',
    },
  });

  renderPanel();
  expect(await screen.findByRole('button', { name: '동기화 요청됨' })).toBeDisabled();

  const callsBeforeFailure = get.mock.calls.length;
  get.mockImplementation((url: string) =>
    url === '/v1/harness/repositories'
      ? Promise.resolve(list(true))
      : Promise.reject(
          new ApiError({ status: 502, code: 'ERR_BAD_RESPONSE', message: '게이트웨이 오류' }),
        ),
  );
  await vi.advanceTimersByTimeAsync(SYNC_POLL_INTERVAL);

  await waitFor(() => expect(get.mock.calls.length).toBeGreaterThan(callsBeforeFailure));
  expect(screen.getByRole('button', { name: '동기화 요청됨' })).toBeInTheDocument();
  expect(screen.queryByText('설정을 불러오지 못했습니다')).not.toBeInTheDocument();
  vi.useRealTimers();
});

it('GitHub에서 설치는 새 창을 열고 설치 주소로 보낸다', async () => {
  const popup = { opener: {}, location: { href: '' }, close: vi.fn() };
  const open = vi.spyOn(window, 'open').mockReturnValue(popup as unknown as Window);
  get.mockImplementation((url: string) =>
    Promise.resolve(
      url === '/v1/harness/repositories'
        ? list(false)
        : ok({
            installUrl: 'https://github.com/apps/ai-harness/installations/new',
            installed: false,
          }),
    ),
  );

  renderPanel();
  fireEvent.click(await screen.findByRole('button', { name: 'GitHub에서 설치' }));

  await waitFor(() =>
    expect(popup.location.href).toBe('https://github.com/apps/ai-harness/installations/new'),
  );
  expect(popup.opener).toBeNull();
  expect(get).toHaveBeenLastCalledWith(
    '/v1/harness/repositories/themoment-team/datagsm-server/install-url',
  );
  open.mockRestore();
});

it('주소를 받기 전에 상세를 떠나도 미리 연 창을 설치 주소로 옮긴다', async () => {
  const popup = { opener: {}, location: { href: '' }, close: vi.fn() };
  const open = vi.spyOn(window, 'open').mockReturnValue(popup as unknown as Window);
  let resolveInstallUrl: (value: unknown) => void = () => {};
  get.mockImplementation((url: string) =>
    url === '/v1/harness/repositories'
      ? Promise.resolve(list(false))
      : new Promise((resolve) => (resolveInstallUrl = resolve)),
  );

  const { unmount } = renderPanel();
  fireEvent.click(await screen.findByRole('button', { name: 'GitHub에서 설치' }));
  await waitFor(() =>
    expect(get).toHaveBeenLastCalledWith(
      '/v1/harness/repositories/themoment-team/datagsm-server/install-url',
    ),
  );
  unmount();
  resolveInstallUrl(
    ok({ installUrl: 'https://github.com/apps/ai-harness/installations/new', installed: false }),
  );

  await waitFor(() =>
    expect(popup.location.href).toBe('https://github.com/apps/ai-harness/installations/new'),
  );
  open.mockRestore();
});

it('내 프로젝트 저장소가 아니면 찾을 수 없다고 알린다', async () => {
  get.mockResolvedValue(ok({ totalElements: 0, repositories: [] }));

  renderPanel();

  expect(await screen.findByText('저장소를 찾을 수 없습니다')).toBeInTheDocument();
});

it('지금 동기화를 누르면 요청하고 실행이 끝날 때까지 동기화 요청됨으로 막는다', async () => {
  installedDetail();
  post.mockResolvedValue(
    ok({
      requestedAt: '2026-12-09T01:00:00Z',
      state: 'IN_PROGRESS',
      url: 'https://github.com/themoment-team/datagsm-server/actions/runs/1',
    }),
  );

  renderPanel();
  fireEvent.click(await screen.findByRole('button', { name: '지금 동기화' }));

  expect(await screen.findByRole('button', { name: '동기화 요청됨' })).toBeDisabled();
  expect(post).toHaveBeenCalledWith('/v1/harness/repositories/themoment-team/datagsm-server/sync');
  expect(toast).toHaveBeenCalledWith('동기화를 요청했습니다', {
    description: 'GitHub Actions에서 진행 상황을 확인하세요.',
  });
});

it('409로 거절되면 상세를 다시 읽고, 새로 열린 동기화 PR이 있으면 서버 문구에 그 PR 번호를 덧붙인다', async () => {
  // 처음 읽은 상세에는 열린 PR이 없고, 그 뒤 열린 PR 때문에 서버가 거절한 경우다.
  installedDetail();
  post.mockRejectedValue(
    new ApiError({
      status: 409,
      code: 'ERR_BAD_REQUEST',
      message: '이미 열려 있는 동기화 PR이 있습니다.',
    }),
  );

  renderPanel();
  fireEvent.click(await screen.findByRole('button', { name: '지금 동기화' }));
  installedDetail({
    recentSyncPullRequests: [{ ...detail.recentSyncPullRequests[0]!, number: 296, state: 'OPEN' }],
  });

  await waitFor(() =>
    expect(toast.error).toHaveBeenCalledWith('이미 열려 있는 동기화 PR이 있습니다.', {
      description: 'PR #296을 먼저 검토하세요.',
    }),
  );
  expect(await screen.findByText('열림')).toBeInTheDocument();
});

it('409인데 다시 읽은 상세에 열린 PR이 없으면 서버 문구만 보여 준다', async () => {
  installedDetail({
    recentSyncPullRequests: [
      { ...detail.recentSyncPullRequests[0]!, number: 296, state: 'CLOSED' },
    ],
  });
  post.mockRejectedValue(
    new ApiError({
      status: 409,
      code: 'ERR_BAD_REQUEST',
      message: '이미 진행 중인 동기화가 있습니다.',
    }),
  );

  renderPanel();
  fireEvent.click(await screen.findByRole('button', { name: '지금 동기화' }));

  await waitFor(() =>
    expect(toast.error).toHaveBeenCalledWith('이미 진행 중인 동기화가 있습니다.'),
  );
});

it('동기화가 진행 중이면 상세를 다시 읽고, 끝나면 지금 동기화를 다시 누를 수 있다', async () => {
  vi.useFakeTimers({ shouldAdvanceTime: true });
  const run = (state: HarnessSyncRunState) => ({
    requestedAt: '2026-12-09T01:00:00Z',
    state,
    url: 'https://github.com/themoment-team/datagsm-server/actions/runs/1',
  });
  installedDetail({ latestSyncRun: run('IN_PROGRESS') });

  renderPanel();
  expect(await screen.findByRole('button', { name: '동기화 요청됨' })).toBeDisabled();

  installedDetail({ latestSyncRun: run('SUCCEEDED') });
  await vi.advanceTimersByTimeAsync(SYNC_POLL_INTERVAL);

  expect(await screen.findByRole('button', { name: '지금 동기화' })).toBeEnabled();
  vi.useRealTimers();
});

it('동기화가 꺼져 있으면 지금 동기화를 막는다', async () => {
  installedDetail({ config: { ...detail.config, enabled: false } });

  renderPanel();

  expect(await screen.findByText(/동기화가 꺼져 있습니다/)).toBeInTheDocument();
  expect(screen.getByRole('button', { name: '지금 동기화' })).toBeDisabled();
});

it('GitHub 저장소가 아니면 지원 안 함 안내와 프로젝트로 가는 버튼을 보여 준다', async () => {
  get.mockResolvedValue(
    ok({
      totalElements: 1,
      repositories: [
        {
          owner: null,
          repo: null,
          fullName: null,
          url: 'https://gitlab.com/gsm/meal-bot',
          supported: false,
          installed: false,
          enabled: null,
          projects: [{ id: 3, name: 'GSM 급식 알리미' }],
        },
      ],
    }),
  );

  renderPanel('gitlab.com~gsm', 'meal-bot');

  expect(await screen.findByText('지원 안 함')).toBeInTheDocument();
  expect(screen.getByRole('heading', { name: /meal-bot/ })).toBeInTheDocument();
  expect(screen.getByText(/GitHub 저장소만 연결할 수 있습니다/)).toBeInTheDocument();
  expect(screen.getByRole('cell', { name: 'gitlab.com/gsm/meal-bot' })).toBeInTheDocument();
  expect(screen.getByRole('link', { name: '프로젝트로 이동' })).toHaveAttribute(
    'href',
    '/projects',
  );
});
