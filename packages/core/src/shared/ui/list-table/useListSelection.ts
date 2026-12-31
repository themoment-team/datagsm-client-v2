'use client';

import type { ChangeEvent } from 'react';

import { useFilterState } from './useFilterState';

// 관리자 목록에서 체크박스로 고른 행을 가진다. 쪽을 넘겨도 남고 filters가 바뀌면 풀린다.
// 다른 쪽에서 고른 행은 지금 목록 응답에 없으므로 id만이 아니라 행 전체를 기억한다(고른 학생의 이름·학번 표시 등).
// isPlaceholderData(목록 query의 값)인 동안에는 이전 필터의 행이 보일 수 있어 고르지 못하게 막는다.
export const useListSelection = <T extends { id: number }>(
  filters: object,
  isPlaceholderData: boolean,
) => {
  const [selected, setSelected] = useFilterState<T[]>(filters, []);
  const selectedIds = new Set(selected.map(({ id }) => id));

  // rows를 함께 고르고 푸는 체크박스의 props. 한 줄이면 [row], 전체 선택이면 지금 쪽의 행을 모두 넘긴다.
  const getCheckboxProps = (rows: T[]) => ({
    checked: rows.length > 0 && rows.every(({ id }) => selectedIds.has(id)),
    disabled: isPlaceholderData,
    onChange: (event: ChangeEvent<HTMLInputElement>) => {
      const { checked } = event.target;
      const ids = new Set(rows.map(({ id }) => id));
      setSelected((current) =>
        checked
          ? [...current, ...rows.filter(({ id }) => !current.some((row) => row.id === id))]
          : current.filter(({ id }) => !ids.has(id)),
      );
    },
  });

  // 고른 행을 보여 주는 칸에서 하나를 뺀다. 그 행이 지금 목록에 없어도 되고, 이전 목록이 보이는 동안에도 된다.
  const deselect = (id: number) => setSelected((current) => current.filter((row) => row.id !== id));

  return { selected, getCheckboxProps, deselect };
};
