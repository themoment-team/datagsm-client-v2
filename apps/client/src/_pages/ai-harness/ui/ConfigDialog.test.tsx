import { ApiError } from '@datagsm/core/shared/api';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, expect, it, vi } from 'vitest';

import type { HarnessRepositoryDetail } from '../model/types';
import { ConfigDialog } from './ConfigDialog';

const post = vi.hoisted(() => vi.fn());

const toast = vi.hoisted(() => Object.assign(vi.fn(), { error: vi.fn() }));

vi.mock('@/shared/api', () => ({ post, get: vi.fn() }));
vi.mock('@datagsm/core/shared/ui/toast', () => ({ toast }));

const ok = <T,>(data: T) => ({ status: '200 OK', code: 200, message: 'OK', data });

const detail: HarnessRepositoryDetail = {
  owner: 'themoment-team',
  repo: 'datagsm-client',
  fullName: 'themoment-team/datagsm-client',
  defaultBranch: 'main',
  configSource: 'enabled: true\n',
  config: {
    enabled: true,
    groups: ['claude'],
    usesDefaultGroups: false,
    baseBranch: null,
    branchPrefix: null,
    language: null,
    prLabel: null,
  },
  items: [
    {
      id: 'claude/skills/data-and-forms',
      domain: 'FRONTEND',
      groups: ['claude'],
      selected: true,
      pinnedVersion: null,
      availableVersions: [],
    },
    {
      id: 'claude/skills/react-best-practices',
      domain: 'FRONTEND',
      groups: [],
      selected: false,
      pinnedVersion: null,
      availableVersions: [],
    },
  ],
  staleOverrideIds: [],
  openConfigPullRequest: null,
  recentSyncPullRequests: [],
  latestSyncRun: null,
};

const preview = (changed: boolean, overrides: Record<string, unknown> = {}) =>
  ok({
    content: changed
      ? 'enabled: true\noverrides:\n  claude/skills/react-best-practices: true\n'
      : 'enabled: true\n',
    currentContent: 'enabled: true\n',
    changed,
    addedItemIds: changed ? ['claude/skills/react-best-practices'] : [],
    removedItemIds: [],
    removedStaleOverrideIds: [],
    ...overrides,
  });

const pullRequest = {
  number: 301,
  title: '[global] AI 하네스 동기화 설정 변경',
  url: 'https://github.com/themoment-team/datagsm-client/pull/301',
  state: 'OPEN',
  headBranch: 'harness-config/1',
  baseBranch: 'main',
  createdAt: '2026-12-08T00:00:00Z',
  updatedAt: '2026-12-08T00:00:00Z',
  mergedAt: null,
};

const renderDialog = () =>
  render(
    <QueryClientProvider client={new QueryClient()}>
      <ConfigDialog
        onClose={vi.fn()}
        owner="themoment-team"
        repo="datagsm-client"
        detail={detail}
        repositoryUrl="https://github.com/themoment-team/datagsm-client"
      />
    </QueryClientProvider>,
  );

beforeEach(() => {
  post.mockReset();
  toast.error.mockReset();
});

it('항목을 골라 미리보기한 뒤 그 선택 그대로 설정 PR을 만들고 PR 주소를 보여 준다', async () => {
  post.mockResolvedValueOnce(preview(true)).mockResolvedValueOnce(ok(pullRequest));
  const body = {
    enabled: true,
    selectedItemIds: ['claude/skills/data-and-forms', 'claude/skills/react-best-practices'],
    groups: ['claude'],
  };
  renderDialog();

  expect(screen.getByText('1 / 3')).toBeInTheDocument();
  expect(screen.getByText('기본으로 받지 않는 항목')).toBeInTheDocument();
  fireEvent.click(screen.getByRole('checkbox', { name: 'react-best-practices' }));
  fireEvent.click(screen.getByRole('button', { name: '다음' }));

  expect(await screen.findByText('2 / 3')).toBeInTheDocument();
  expect(post).toHaveBeenLastCalledWith(
    '/v1/harness/repositories/themoment-team/datagsm-client/config/preview',
    body,
  );
  expect(screen.getByRole('cell', { name: '1개' })).toBeInTheDocument();
  expect(screen.getByText(/\+ overrides:/)).toBeInTheDocument();

  fireEvent.click(screen.getByRole('button', { name: '설정 PR 만들기' }));

  expect(await screen.findByText('3 / 3')).toBeInTheDocument();
  expect(post).toHaveBeenLastCalledWith(
    '/v1/harness/repositories/themoment-team/datagsm-client/config/pull-requests',
    body,
  );
  expect(screen.getByText('github.com/themoment-team/datagsm-client/pull/301')).toBeInTheDocument();
});

it('바뀐 설정이 없으면 설정 PR을 만들 수 없다', async () => {
  post.mockResolvedValueOnce(preview(false));
  renderDialog();

  fireEvent.click(screen.getByRole('button', { name: '다음' }));

  expect(
    await screen.findByText('바뀐 설정이 없습니다. 이전 단계에서 항목을 바꾸세요.'),
  ).toBeInTheDocument();
  expect(screen.getByRole('cell', { name: '없음' })).toBeInTheDocument();
  expect(screen.getByRole('button', { name: '설정 PR 만들기' })).toBeDisabled();

  fireEvent.click(screen.getByRole('button', { name: '이전' }));
  await waitFor(() => expect(screen.getByText('1 / 3')).toBeInTheDocument());
});

it('자동 수신이면 받을 도구를 보여 주고, 고정 선택으로 바꾸면 빈 groups를 보낸다', async () => {
  post.mockResolvedValueOnce(preview(true));
  renderDialog();

  expect(screen.getByRole('checkbox', { name: 'Claude' })).toBeChecked();
  fireEvent.click(screen.getByRole('button', { name: '고정 선택으로 바꾸기' }));

  expect(screen.queryByRole('heading', { name: '자동으로 받을 도구' })).not.toBeInTheDocument();
  fireEvent.click(screen.getByRole('button', { name: '다음' }));

  await waitFor(() =>
    expect(post).toHaveBeenLastCalledWith(
      '/v1/harness/repositories/themoment-team/datagsm-client/config/preview',
      { enabled: true, selectedItemIds: ['claude/skills/data-and-forms'], groups: [] },
    ),
  );
});

it('마지막 도구를 해제해도 자동으로 받을 도구를 남겨 다시 체크할 수 있다', () => {
  renderDialog();

  const claude = screen.getByRole('checkbox', { name: 'Claude' });
  fireEvent.click(claude);

  expect(screen.getByRole('heading', { name: '자동으로 받을 도구' })).toBeInTheDocument();
  expect(claude).not.toBeChecked();

  fireEvent.click(claude);
  expect(claude).toBeChecked();
});

// 서버는 groups가 없고 항목이 0개면 고정 선택으로 바꾼다. 화면에 체크된 자동 수신 도구가 빠지지 않게 groups를 늘 보낸다.
it('항목을 모두 해제해도 체크된 자동으로 받을 도구를 함께 보낸다', async () => {
  post.mockResolvedValueOnce(preview(true));
  renderDialog();

  fireEvent.click(screen.getByRole('checkbox', { name: 'data-and-forms' }));
  expect(screen.getByRole('checkbox', { name: 'Claude' })).toBeChecked();
  fireEvent.click(screen.getByRole('button', { name: '다음' }));

  await waitFor(() =>
    expect(post).toHaveBeenLastCalledWith(
      '/v1/harness/repositories/themoment-team/datagsm-client/config/preview',
      { enabled: true, selectedItemIds: [], groups: ['claude'] },
    ),
  );
});

it('동기화 스위치만 끄면 끈 상태의 설명을 보여 주고 바뀌는 항목을 동기화 끔으로 적는다', async () => {
  post.mockResolvedValueOnce(preview(true, { addedItemIds: [] }));
  renderDialog();

  expect(screen.getByText('새 변경을 동기화 PR로 받습니다.')).toBeInTheDocument();
  fireEvent.click(screen.getByRole('switch', { name: /동기화 사용/ }));
  expect(await screen.findByText('새 동기화 PR과 정리 PR을 만들지 않습니다.')).toBeInTheDocument();
  fireEvent.click(screen.getByRole('button', { name: '다음' }));

  expect(await screen.findByRole('cell', { name: '동기화 끔' })).toBeInTheDocument();
});

it('설정 PR을 만드는 동안 버튼 문구를 만드는 중…으로 바꾼다', async () => {
  let resolveCreate: (value: unknown) => void = () => {};
  post
    .mockResolvedValueOnce(preview(true))
    .mockReturnValueOnce(new Promise((resolve) => (resolveCreate = resolve)));
  renderDialog();

  fireEvent.click(screen.getByRole('button', { name: '다음' }));
  fireEvent.click(await screen.findByRole('button', { name: '설정 PR 만들기' }));

  expect(await screen.findByRole('button', { name: '만드는 중…' })).toBeDisabled();
  resolveCreate(ok(pullRequest));
  expect(await screen.findByText('3 / 3')).toBeInTheDocument();
});

it.each([
  [
    new ApiError({
      status: 403,
      code: 'ERR_BAD_REQUEST',
      message: '내 프로젝트에 등록된 레포지토리가 아닙니다.',
    }),
    [
      '이 저장소를 관리할 권한이 없습니다',
      { description: '프로젝트 참여자만 설정을 바꿀 수 있습니다.' },
    ],
  ],
  [
    new ApiError({
      status: 502,
      code: 'ERR_BAD_RESPONSE',
      message: 'Request failed with status code 502',
    }),
    ['설정 PR을 만들지 못했습니다', { description: '잠시 뒤 다시 시도하세요.' }],
  ],
  [
    new ApiError({
      status: 400,
      code: 'ERR_BAD_REQUEST',
      message: '대상 브랜치를 찾을 수 없습니다.',
    }),
    ['대상 브랜치를 찾을 수 없습니다.'],
  ],
])('설정 PR을 만들지 못하면 상태에 맞는 문구로 알린다 (%#)', async (error, expected) => {
  post.mockResolvedValueOnce(preview(true)).mockRejectedValueOnce(error);
  renderDialog();

  fireEvent.click(screen.getByRole('button', { name: '다음' }));
  fireEvent.click(await screen.findByRole('button', { name: '설정 PR 만들기' }));

  await waitFor(() => expect(toast.error).toHaveBeenCalledWith(...expected));
});
