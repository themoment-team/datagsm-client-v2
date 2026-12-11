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

// API 실패는 4xx면 서버 문구를 토스트 제목으로 쓴다. 5xx와 응답이 없는 실패는 본문이 없으면 axios 문구
// (Request failed with status code 502)가 오므로 fallback 제목에 다시 시도하라는 설명을 붙인다(Figma "설정 PR 만들기 실패").
export const toastApiError = (error: unknown, fallback: string) => {
  if (error instanceof ApiError && error.status >= 400 && error.status < 500) {
    toast.error(error.message);
    return;
  }

  toast.error(fallback, { description: '잠시 뒤 다시 시도하세요.' });
};

// 설정 미리보기·설정 PR 만들기 실패. 403은 Figma "권한 없음" 문구를 쓴다.
// 400은 기준 브랜치 없음과 고른 항목이 최신 목록에 없음이 같은 상태라 구분할 수 없어 서버 문구를 쓴다.
export const toastConfigError = (error: unknown, fallback: string) => {
  if (error instanceof ApiError && error.status === 403) {
    toast.error('이 저장소를 관리할 권한이 없습니다', {
      description: '프로젝트 참여자만 설정을 바꿀 수 있습니다.',
    });
    return;
  }

  toastApiError(error, fallback);
};
