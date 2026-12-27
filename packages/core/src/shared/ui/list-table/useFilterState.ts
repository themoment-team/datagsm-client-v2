'use client';

import { useState } from 'react';

// filters(검색어·필터·정렬)가 바뀌면 처음 값으로 돌아가는 state.
// effect로 되돌리면 바뀐 필터에 옛 값(쪽 번호 등)을 쓴 요청이 한 번 나가므로 렌더 중에 되돌린다.
export const useFilterState = <T>(filters: object, initial: T) => {
  const filterKey = JSON.stringify(filters);
  const [state, setState] = useState(initial);
  const [prevFilterKey, setPrevFilterKey] = useState(filterKey);

  if (filterKey !== prevFilterKey) {
    setPrevFilterKey(filterKey);
    setState(initial);
  }

  return [state, setState] as const;
};
