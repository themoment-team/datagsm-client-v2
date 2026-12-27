import { STUDENT_URL, studentQueries } from '@datagsm/core/entities/student';
import { useMutation, useQueryClient } from '@tanstack/react-query';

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
      post<void>(STUDENT_URL.dataEditRequests, request),
    // 목록을 다시 받는 것을 기다리지 않는다. 기다리면 학생 관리로 돌아가는 것이 늦어진다.
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: studentQueries.lists() });
    },
  });
};
