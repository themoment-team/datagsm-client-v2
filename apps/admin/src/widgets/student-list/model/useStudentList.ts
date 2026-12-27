'use client';

import { useState } from 'react';

import { studentQueries } from '@datagsm/core/entities/student';
import { useListPaging } from '@datagsm/core/shared/ui/list-table';
import { keepPreviousData, useQuery } from '@tanstack/react-query';

import { get } from '@/shared/api';

import { useDebouncedValue } from '../lib/useDebouncedValue';
import {
  changeStudentFilters,
  DEFAULT_STUDENT_FILTERS,
  type StudentFilters,
  toStudentListParams,
} from './studentFilters';

// 학생 목록의 필터, 쪽, 조회를 가진다. 화면이 이 훅을 부르고 결과를 StudentList에 넘긴다.
// 목록 밖(상세 칸, 컬럼 초기화의 고른 학생 칸)에서도 지금 쪽의 학생을 쓰기 때문이다.
export const useStudentList = () => {
  const [filters, setFilters] = useState(DEFAULT_STUDENT_FILTERS);
  const name = useDebouncedValue(filters.name);
  const params = toStudentListParams({ ...filters, name });
  const paging = useListPaging(params);
  const { data, isError, isPlaceholderData, refetch } = useQuery({
    ...studentQueries.list(get, { ...params, page: paging.page, size: paging.size ?? 0 }),
    enabled: paging.size !== null,
    placeholderData: keepPreviousData,
  });

  return {
    filters,
    changeFilters: (change: Partial<StudentFilters>) =>
      setFilters((current) => changeStudentFilters(current, change)),
    paging,
    // 지금 쪽의 학생. 받기 전에는 undefined다.
    students: data?.students,
    totalElements: data?.totalElements,
    // 보여 줄 목록이 하나도 없이 실패했을 때만 true다. 다시 받다가 실패하면 받아 둔 목록을 그대로 보여 준다.
    isFailed: isError && !data,
    // 새 필터나 쪽의 응답을 기다리는 동안 이전 목록을 보여 주고 있다.
    isPlaceholderData,
    refetch,
  };
};

export type StudentListState = ReturnType<typeof useStudentList>;
