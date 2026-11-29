import { describe, expect, it } from 'vitest';

import { getPageItems, type PageItem } from './getPageItems';

const S = 'start-ellipsis';
const E = 'end-ellipsis';

describe('getPageItems', () => {
  it.each<[number, number, PageItem[]]>([
    // 쪽이 적으면 모두 숫자다.
    [1, 1, [1]],
    [1, 2, [1, 2]],
    [2, 3, [1, 2, 3]],
    [1, 5, [1, 2, 3, 4, 5]],
    // 가려지는 쪽이 1~2쪽이면 숫자로 보인다.
    [4, 7, [1, 2, 3, 4, 5, 6, 7]],
    [3, 7, [1, 2, 3, 4, 5, 6, 7]],
    [3, 6, [1, 2, 3, 4, 5, 6]],
    // 3쪽 이상 가려지면 '…'이다.
    [1, 6, [1, 2, E, 6]],
    [1, 7, [1, 2, E, 7]],
    [7, 7, [1, S, 6, 7]],
    [1, 16, [1, 2, E, 16]],
    [2, 16, [1, 2, 3, E, 16]],
    [3, 16, [1, 2, 3, 4, E, 16]],
    [4, 16, [1, 2, 3, 4, 5, E, 16]],
    [5, 16, [1, 2, 3, 4, 5, 6, E, 16]],
    [6, 16, [1, S, 5, 6, 7, E, 16]],
    [8, 16, [1, S, 7, 8, 9, E, 16]],
    [11, 16, [1, S, 10, 11, 12, E, 16]],
    [12, 16, [1, S, 11, 12, 13, 14, 15, 16]],
    [15, 16, [1, S, 14, 15, 16]],
    [16, 16, [1, S, 15, 16]],
    [5, 10, [1, 2, 3, 4, 5, 6, E, 10]],
    [5, 11, [1, 2, 3, 4, 5, 6, E, 11]],
    // 양쪽에 2쪽씩 가려지면 '…' 없이 9칸이 가장 많다.
    [5, 9, [1, 2, 3, 4, 5, 6, 7, 8, 9]],
  ])('page %i / %i → %j', (page, totalPages, expected) => {
    expect(getPageItems(page, totalPages)).toEqual(expected);
  });

  it('범위 밖의 page는 가까운 끝으로, 1보다 작은 totalPages는 1쪽으로 본다', () => {
    expect(getPageItems(0, 16)).toEqual([1, 2, E, 16]);
    expect(getPageItems(99, 16)).toEqual([1, S, 15, 16]);
    expect(getPageItems(1, 0)).toEqual([1]);
  });

  it('칸은 많아야 9개다', () => {
    for (let total = 1; total <= 40; total += 1) {
      for (let page = 1; page <= total; page += 1) {
        expect(getPageItems(page, total).length).toBeLessThanOrEqual(9);
      }
    }
  });
});
