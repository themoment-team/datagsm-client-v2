import { useState } from 'react';

import type { ApiResponse } from '@datagsm/core/shared/api';
import { useMutation, useQueryClient } from '@tanstack/react-query';

import {
  isEnrolledRole,
  type Student,
  STUDENT_URL,
  studentQueries,
  type StudentRole,
} from '@/entities/student';
import { patch, put } from '@/shared/api';

import {
  type StudentFormInput,
  toUpdateStudentRequest,
  type UpdateStudentRequest,
} from '../model/studentFormSchema';

type UpdateStudentVariables =
  // 졸업·자퇴로 바꾼다. 서버가 학번 등을 지우고, 이어서 PUT을 보내면 400이라 구분만 보낸다.
  | { role: Exclude<StudentRole, UpdateStudentRequest['role']> }
  // 재학생으로 저장한다. 폼 전체와 그중 고친 칸이다.
  | {
      input: StudentFormInput;
      dirtyFields: Partial<Record<keyof StudentFormInput, boolean>>;
    };

// 창을 연 뒤 다른 곳에서 학생이 바뀌거나 지워져, 고친 칸만 덮어써서는 저장할 수 없다.
export class StudentChangedError extends Error {}

// 서버에서 졸업·자퇴 상태를 바꾸는 API(PATCH)와 재학생 정보를 바꾸는 API(PUT)가 따로다.
// 졸업·자퇴한 학생을 재학생으로 되돌릴 때는 PATCH로 재학생이 된 뒤에야 PUT이 된다.
// PATCH만 되고 PUT이 실패할 수 있어 서버의 현재 구분을 serverRole로 기억한다. 다시 저장하면 PUT만 보낸다.
export const useUpdateStudent = (student?: Student) => {
  const queryClient = useQueryClient();
  const [serverRole, setServerRole] = useState(student?.role);

  const mutation = useMutation({
    mutationFn: async (variables: UpdateStudentVariables) => {
      if (!student || !serverRole) throw new Error('수정할 학생이 없습니다');

      const changeRole = async (role: StudentRole) => {
        await patch<void, { status: StudentRole }>(STUDENT_URL.status(student.id), {
          status: role,
        });
        setServerRole(role);
      };

      if ('role' in variables) {
        await changeRole(variables.role);
        return;
      }

      // 조회에 실패하면 아무것도 바꾸지 않고 멈추도록 PATCH보다 먼저 받는다.
      const { students } = await queryClient.fetchQuery({
        ...studentQueries.list({
          page: 0,
          size: 1,
          sortBy: 'ID',
          studentId: student.id,
          includeGraduates: true,
          includeWithdrawn: true,
        }),
        staleTime: 0,
      });
      const latest = students[0];
      const request =
        latest && toUpdateStudentRequest(latest, variables.input, variables.dirtyFields);
      if (!request) throw new StudentChangedError();

      if (!isEnrolledRole(serverRole)) await changeRole(request.role);
      await put<ApiResponse<Student>, UpdateStudentRequest>(
        STUDENT_URL.detail(student.id),
        request,
      );
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: studentQueries.lists() }),
    // PATCH만 반영됐을 수 있어 실패해도 목록을 다시 받는다. 오류를 늦게 알리지 않게 기다리지는 않는다.
    onError: () => {
      void queryClient.invalidateQueries({ queryKey: studentQueries.lists() });
    },
  });

  return { ...mutation, serverRole };
};
