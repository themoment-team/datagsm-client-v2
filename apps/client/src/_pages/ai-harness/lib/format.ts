import { ApiError } from '@datagsm/core/shared/api';
import { toast } from '@datagsm/core/shared/ui/toast';

import type { HarnessPullRequest } from '../model/types';

// 표에는 https:// 없이 github.com/<owner>/<repo>로 보여 준다(Figma).
export const formatRepositoryUrl = (url: string) => url.replace(/^https?:\/\//, '');

// 사용자는 모두 한국에 있으므로 서버 시각(UTC)을 한국 시간으로 보여 준다. 예: 11월 17일 14:20
const syncTimeFormat = new Intl.DateTimeFormat('ko-KR', {
  timeZone: 'Asia/Seoul',
  month: 'long',
  day: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
});

export const formatSyncTime = (iso: string) => syncTimeFormat.format(new Date(iso));

// 최근 동기화 PR은 최신순이다. 마지막으로 병합된 시각을 마지막 동기화로 본다.
export const findLastSyncedAt = (pullRequests: HarnessPullRequest[]) =>
  pullRequests.find((pullRequest) => pullRequest.mergedAt !== null)?.mergedAt ?? null;

// API 실패는 서버 문구를 토스트로 알린다. 서버 문구가 없는 실패는 fallback을 쓴다.
export const toastApiError = (error: unknown, fallback: string) => {
  toast.error(error instanceof ApiError && error.status !== 0 ? error.message : fallback);
};
