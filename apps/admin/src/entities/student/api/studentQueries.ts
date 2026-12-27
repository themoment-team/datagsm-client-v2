import type { ApiResponse } from '@datagsm/core/shared/api';
import { queryOptions } from '@tanstack/react-query';

import { get } from '@/shared/api';

import type { StudentList, StudentListParams } from '../model/student';
import { STUDENT_URL } from './studentUrl';

export const studentQueries = {
  all: () => ['students'] as const,
  lists: () => [...studentQueries.all(), 'list'] as const,
  // 학생 하나만 주는 API는 없다. 목록 응답에 상세 화면이 쓰는 값이 모두 있고, 한 명만 찾을 때는 studentId를 보낸다.
  list: (params: StudentListParams) =>
    queryOptions({
      queryKey: [...studentQueries.lists(), params],
      queryFn: async () => (await get<ApiResponse<StudentList>>(STUDENT_URL.list, { params })).data,
    }),
};
