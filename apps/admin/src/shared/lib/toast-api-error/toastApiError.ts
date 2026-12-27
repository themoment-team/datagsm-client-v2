import { ApiError } from '@datagsm/core/shared/api';
import { toast } from '@datagsm/core/shared/ui/toast';

// 처리 실패 토스트. 4xx면 서버 문구("이미 존재하는 학번입니다." 등)를 제목으로 쓰고,
// 5xx와 응답이 없는 실패는 화면이 정한 제목에 다시 시도하라는 설명을 붙인다.
export const toastApiError = (error: unknown, fallback: string) => {
  if (error instanceof ApiError && error.status >= 400 && error.status < 500) {
    toast.error(error.message);
    return;
  }

  toast.error(fallback, { description: '잠시 뒤 다시 시도하세요.' });
};
