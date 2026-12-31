import type { ApiResponse } from '@datagsm/core/shared/api';
import { useMutation, useQueryClient } from '@tanstack/react-query';

import { type Student, STUDENT_URL, studentQueries } from '@/entities/student';
import { post } from '@/shared/api';

import type { CreateStudentRequest } from '../model/studentFormSchema';

export const useCreateStudent = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (body: CreateStudentRequest) =>
      (await post<ApiResponse<Student>, CreateStudentRequest>(STUDENT_URL.list, body)).data,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: studentQueries.lists() }),
    // 응답을 받지 못한 실패는 서버에서 추가됐을 수 있어 목록을 다시 받는다. 오류를 늦게 알리지 않게 기다리지는 않는다.
    onError: () => {
      void queryClient.invalidateQueries({ queryKey: studentQueries.lists() });
    },
  });
};
