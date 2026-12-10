import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, expect, it, vi } from 'vitest';

import type { HarnessRepositoryDetail } from '../model/types';
import { ConfigDialog } from './ConfigDialog';

const post = vi.hoisted(() => vi.fn());

vi.mock('@/shared/api', () => ({ post, get: vi.fn() }));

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

const preview = (changed: boolean) =>
  ok({
    content: changed
      ? 'enabled: true\noverrides:\n  claude/skills/react-best-practices: true\n'
      : 'enabled: true\n',
    currentContent: 'enabled: true\n',
    changed,
    addedItemIds: changed ? ['claude/skills/react-best-practices'] : [],
    removedItemIds: [],
    removedStaleOverrideIds: [],
  });

const renderDialog = () =>
  render(
    <QueryClientProvider client={new QueryClient()}>
      <ConfigDialog
        open
        onClose={vi.fn()}
        detail={detail}
        repositoryUrl="https://github.com/themoment-team/datagsm-client"
      />
    </QueryClientProvider>,
  );

beforeEach(() => {
  post.mockReset();
});

it('항목을 골라 미리보기한 뒤 그 선택 그대로 설정 PR을 만들고 PR 주소를 보여 준다', async () => {
  post.mockResolvedValueOnce(preview(true)).mockResolvedValueOnce(
    ok({
      number: 301,
      title: '[global] AI 하네스 동기화 설정 변경',
      url: 'https://github.com/themoment-team/datagsm-client/pull/301',
      state: 'OPEN',
      headBranch: 'harness-config/1',
      baseBranch: 'main',
      createdAt: '2026-12-08T00:00:00Z',
      updatedAt: '2026-12-08T00:00:00Z',
      mergedAt: null,
    }),
  );
  const body = {
    enabled: true,
    selectedItemIds: ['claude/skills/data-and-forms', 'claude/skills/react-best-practices'],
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
