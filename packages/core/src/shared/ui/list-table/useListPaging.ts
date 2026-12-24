'use client';

import { type Dispatch, type SetStateAction, useState } from 'react';

export interface ListPaging {
  // 서버에 보내는 값이라 0부터 센다. 화면의 쪽 번호(1부터)는 ListTable이 바꿔 그린다.
  page: number;
  // 한 쪽 행 수. ListTable이 높이를 재기 전에는 null이므로 그동안 목록을 요청하지 않는다.
  size: number | null;
  setPage: (page: number) => void;
  setSize: Dispatch<SetStateAction<number | null>>;
}

// 관리자 목록의 쪽과 행 수를 가진다. filters(검색어·필터·정렬)가 바뀌면 첫 쪽으로 돌아간다.
// 쪽 번호 대신 보던 첫 행의 순번을 기억하므로, 행 수가 바뀌어도 그 행이 들어 있는 쪽이 나온다.
export const useListPaging = (filters: object): ListPaging => {
  const filterKey = JSON.stringify(filters);
  const [size, setSize] = useState<number | null>(null);
  const [firstRow, setFirstRow] = useState(0);
  const [prevFilterKey, setPrevFilterKey] = useState(filterKey);

  // effect로 되돌리면 바뀐 필터의 옛 쪽을 한 번 요청하게 되므로 렌더 중에 되돌린다.
  if (filterKey !== prevFilterKey) {
    setPrevFilterKey(filterKey);
    setFirstRow(0);
  }

  return {
    page: size === null ? 0 : Math.floor(firstRow / size),
    size,
    setPage: (page) => setFirstRow(page * (size ?? 0)),
    setSize,
  };
};
