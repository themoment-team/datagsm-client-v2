import { ApiError } from '@datagsm/core/shared/api';
import { beforeEach, expect, it, vi } from 'vitest';

import type { HarnessPullRequest } from '../model/types';
import {
  findLastSyncedAt,
  formatRepositoryUrl,
  formatSyncTime,
  toastApiError,
  toastConfigError,
} from './format';

const toast = vi.hoisted(() => Object.assign(vi.fn(), { error: vi.fn() }));

vi.mock('@datagsm/core/shared/ui/toast', () => ({ toast }));

const apiError = (status: number, message: string) =>
  new ApiError({ status, code: 'ERR_BAD_REQUEST', message });

beforeEach(() => {
  toast.error.mockReset();
});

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

it('4xx 실패는 서버 문구를 제목으로 보여 준다', () => {
  toastApiError(apiError(409, '이미 진행 중인 동기화가 있습니다.'), '동기화를 요청하지 못했습니다');

  expect(toast.error).toHaveBeenCalledWith('이미 진행 중인 동기화가 있습니다.');
});

it.each([502, 504, 0])(
  '%i 실패는 axios 문구 대신 fallback과 다시 시도 안내를 보여 준다',
  (status) => {
    toastApiError(
      apiError(status, 'Request failed with status code 502'),
      '동기화를 요청하지 못했습니다',
    );

    expect(toast.error).toHaveBeenCalledWith('동기화를 요청하지 못했습니다', {
      description: '잠시 뒤 다시 시도하세요.',
    });
  },
);

it('설정 실패가 403이면 권한 없음 문구를 보여 준다', () => {
  toastConfigError(
    apiError(403, '내 프로젝트에 등록된 레포지토리가 아닙니다.'),
    '설정 PR을 만들지 못했습니다',
  );

  expect(toast.error).toHaveBeenCalledWith('이 저장소를 관리할 권한이 없습니다', {
    description: '프로젝트 참여자만 설정을 바꿀 수 있습니다.',
  });
});
