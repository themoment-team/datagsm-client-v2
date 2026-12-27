import { ApiError } from '@datagsm/core/shared/api';
import { beforeEach, expect, it, vi } from 'vitest';

import { toastApiError } from './toastApiError';

const toast = vi.hoisted(() => ({ error: vi.fn() }));

vi.mock('@datagsm/core/shared/ui/toast', () => ({ toast }));

beforeEach(() => toast.error.mockReset());

it('4xx는 서버 문구를 그대로 알린다', () => {
  toastApiError(
    new ApiError({ status: 409, code: 'ERR_BAD_REQUEST', message: '이미 존재하는 학번입니다.' }),
    '학생을 추가하지 못했습니다',
  );

  expect(toast.error).toHaveBeenCalledWith('이미 존재하는 학번입니다.');
});

it.each([500, 0])('상태 %d는 정한 제목과 다시 시도하라는 설명을 알린다', (status) => {
  toastApiError(
    new ApiError({ status, code: 'ERR_NETWORK', message: 'Network Error' }),
    '학생을 추가하지 못했습니다',
  );

  expect(toast.error).toHaveBeenCalledWith('학생을 추가하지 못했습니다', {
    description: '잠시 뒤 다시 시도하세요.',
  });
});
