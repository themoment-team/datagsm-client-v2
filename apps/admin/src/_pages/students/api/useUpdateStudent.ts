import { useState } from 'react';

import {
  isEnrolledRole,
  type Student,
  STUDENT_URL,
  studentQueries,
  type StudentRole,
} from '@datagsm/core/entities/student';
import type { ApiResponse } from '@datagsm/core/shared/api';
import { useMutation, useQueryClient } from '@tanstack/react-query';

import { patch, put } from '@/shared/api';

import type { UpdateStudentRequest } from '../model/studentFormSchema';

type UpdateStudentVariables =
  // 졸업·자퇴로 바꾼다. 서버가 학번 등을 지우고, 이어서 PUT을 보내면 400이라 구분만 보낸다.
  | { role: Exclude<StudentRole, UpdateStudentRequest['role']> }
  // 재학생으로 저장한다.
  | UpdateStudentRequest;

// 서버에서 졸업·자퇴 상태를 바꾸는 API(PATCH)와 재학생 정보를 바꾸는 API(PUT)가 따로다.
// 졸업·자퇴한 학생을 재학생으로 되돌릴 때는 PATCH로 재학생이 된 뒤에야 PUT이 된다.
// PATCH만 되고 PUT이 실패할 수 있어 서버의 현재 구분을 serverRole로 기억한다. 다시 저장하면 PUT만 보낸다.
export const useUpdateStudent = (student?: Student) => {
  const queryClient = useQueryClient();
  const [serverRole, setServerRole] = useState(student?.role);

  const mutation = useMutation({
    mutationFn: async (variables: UpdateStudentVariables) => {
      if (!student || !serverRole) throw new Error('수정할 학생이 없습니다');

      if (!isEnrolledRole(variables.role) || !isEnrolledRole(serverRole)) {
        await patch<void, { status: StudentRole }>(STUDENT_URL.status(student.id), {
          status: variables.role,
        });
        setServerRole(variables.role);
      }

      if ('email' in variables) {
        const { data } = await put<ApiResponse<Student>, UpdateStudentRequest>(
          STUDENT_URL.detail(student.id),
          variables,
        );

        return data;
      }

      // 구분만 바꾸는 PATCH는 본문이 없다.
      return undefined;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: studentQueries.lists() }),
    // PATCH만 반영됐을 수 있어 실패해도 목록을 다시 받는다. 오류를 늦게 알리지 않게 기다리지는 않는다.
    onError: () => {
      void queryClient.invalidateQueries({ queryKey: studentQueries.lists() });
    },
  });

  return { ...mutation, serverRole };
};
