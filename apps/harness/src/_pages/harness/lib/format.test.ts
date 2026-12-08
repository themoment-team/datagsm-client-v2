import { expect, it } from 'vitest';

import type { HarnessPullRequest } from '../model/types';
import { findLastSyncedAt, formatRepositoryUrl, formatSyncTime } from './format';

const pullRequest = (mergedAt: string | null): HarnessPullRequest => ({
  number: 1,
  title: 'AI Harness 동기화',
  url: 'https://github.com/themoment-team/datagsm-server/pull/1',
  state: mergedAt ? 'MERGED' : 'OPEN',
  headBranch: 'harness-sync/develop',
  baseBranch: 'develop',
  createdAt: '2026-11-17T05:00:00Z',
  updatedAt: '2026-11-17T05:20:00Z',
  mergedAt,
});

it('저장소 주소는 https:// 없이 보여 준다', () => {
  expect(formatRepositoryUrl('https://github.com/themoment-team/datagsm-server')).toBe(
    'github.com/themoment-team/datagsm-server',
  );
});

it('동기화 시각은 한국 시간으로 월·일·시각만 보여 준다', () => {
  expect(formatSyncTime('2026-11-17T05:20:00Z')).toBe('11월 17일 14:20');
});

it('마지막 동기화는 최신순 목록에서 처음 병합된 PR의 시각이다', () => {
  expect(
    findLastSyncedAt([
      pullRequest(null),
      pullRequest('2026-11-17T05:20:00Z'),
      pullRequest('2026-11-01T00:00:00Z'),
    ]),
  ).toBe('2026-11-17T05:20:00Z');
  expect(findLastSyncedAt([pullRequest(null)])).toBeNull();
});
