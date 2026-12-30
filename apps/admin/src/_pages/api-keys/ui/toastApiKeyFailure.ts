import { ApiError } from '@datagsm/core/shared/api';
import { toast } from '@datagsm/core/shared/ui/toast';

// 4xx면 서버 문구를 제목으로 쓰고, 5xx와 응답이 없는 실패는 다시 시도하라고 알린다.
export const toastApiKeyFailure = (error: unknown, fallback: string) => {
  if (error instanceof ApiError && error.status >= 400 && error.status < 500) {
    toast.error(error.message);
    return;
  }

  toast.error(fallback, { description: '잠시 뒤 다시 시도하세요.' });
};
