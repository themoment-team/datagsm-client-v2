import { STUDENT_URL, studentQueries } from '@datagsm/core/entities/student';
import type { ApiResponse } from '@datagsm/core/shared/api';
import { useMutation, useQueryClient } from '@tanstack/react-query';

import { post } from '@/shared/api';

// 3학년 전체를 졸업생으로 바꾸고 바꾼 학생 수를 준다.
export const useGraduateThirdGrade = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async () =>
      (
        await post<ApiResponse<{ graduatedCount: number }>>(
          STUDENT_URL.graduateThirdGrade,
          undefined,
          // 한 학년을 한 번에 고치므로 공통 timeout(10초)보다 오래 기다린다.
          { timeout: 60_000 },
        )
      ).data,
    // 응답을 받지 못한 실패는 서버에서 처리됐을 수 있으므로 실패해도 목록을 다시 받는다.
    onSettled: () => {
      void queryClient.invalidateQueries({ queryKey: studentQueries.lists() });
    },
  });
};
