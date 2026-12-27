import { type Student, STUDENT_URL, studentQueries } from '@datagsm/core/entities/student';
import type { ApiResponse } from '@datagsm/core/shared/api';
import { useMutation, useQueryClient } from '@tanstack/react-query';

import { post } from '@/shared/api';

import type { CreateStudentRequest } from '../model/studentFormSchema';

export const useCreateStudent = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (body: CreateStudentRequest) =>
      (await post<ApiResponse<Student>, CreateStudentRequest>(STUDENT_URL.list, body)).data,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: studentQueries.lists() }),
  });
};
