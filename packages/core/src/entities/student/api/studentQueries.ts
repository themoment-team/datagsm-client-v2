import type { ApiGet, ApiResponse } from '@datagsm/core/shared/api';
import { queryOptions } from '@tanstack/react-query';

import type { StudentList, StudentListParams } from '../model/student';
import { STUDENT_URL } from './studentUrl';

// core는 앱의 HTTP 메서드를 가져올 수 없으므로 get을 받는다(accountQueries와 같다).
export const studentQueries = {
  all: () => ['students'] as const,
  lists: () => [...studentQueries.all(), 'list'] as const,
  // 학생 하나만 주는 API는 없다. 목록 응답에 상세 화면이 쓰는 값이 모두 있다.
  list: (get: ApiGet, params: StudentListParams) =>
    queryOptions({
      queryKey: [...studentQueries.lists(), params],
      queryFn: async () => (await get<ApiResponse<StudentList>>(STUDENT_URL.list, { params })).data,
    }),
};
