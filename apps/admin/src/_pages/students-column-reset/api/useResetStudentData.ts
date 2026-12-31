import { useMutation, useQueryClient } from '@tanstack/react-query';

import { STUDENT_URL, studentQueries } from '@/entities/student';
import { post } from '@/shared/api';

import type { ResetField } from '../model/resetField';

interface ResetStudentDataRequest {
  studentIds: number[];
  fields: ResetField[];
}

export const useResetStudentData = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (request: ResetStudentDataRequest) =>
      // 여러 학생을 한 번에 고치므로 공통 timeout(10초)보다 오래 기다린다.
      post<void>(STUDENT_URL.dataEditRequests, request, { timeout: 60_000 }),
    // 응답을 받지 못한 실패는 서버에서 처리됐을 수 있으므로 실패해도 목록을 다시 받는다.
    // 다시 받는 것을 기다리지는 않는다. 기다리면 학생 관리로 돌아가는 것이 늦어진다.
    onSettled: () => {
      void queryClient.invalidateQueries({ queryKey: studentQueries.lists() });
    },
  });
};
