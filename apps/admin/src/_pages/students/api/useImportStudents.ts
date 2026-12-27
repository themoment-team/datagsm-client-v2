import { STUDENT_URL, studentQueries } from '@datagsm/core/entities/student';
import type { ApiMessageResponse } from '@datagsm/core/shared/api';
import { useMutation, useQueryClient } from '@tanstack/react-query';

import { post } from '@/shared/api';

// Excel의 값으로 재학생 전체를 고친다. 새 학생은 만들지 않는다.
export const useImportStudents = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (file: File) => {
      const body = new FormData();
      body.append('file', file);
      // Content-Type은 정하지 않는다. 브라우저가 multipart 경계(boundary)를 넣어 정한다.
      // 재학생 전체를 한 번에 고치므로 공통 timeout(10초)보다 오래 기다린다.
      return post<ApiMessageResponse, FormData>(STUDENT_URL.imports, body, { timeout: 60_000 });
    },
    // 응답을 받지 못한 실패는 서버에서 처리됐을 수 있으므로 실패해도 목록을 다시 받는다.
    onSettled: () => {
      void queryClient.invalidateQueries({ queryKey: studentQueries.lists() });
    },
  });
};
