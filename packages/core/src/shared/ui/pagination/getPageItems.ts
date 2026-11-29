// 페이지 번호 칸 하나. 숫자는 그 쪽(1부터), 문자열은 가려진 쪽을 대신하는 '…' 칸이다.
// '…'은 현재 쪽 앞과 뒤에 하나씩 생길 수 있어서 두 이름으로 나눈다(React key와 입력 상태를 따로 둔다).
export type PageItem = number | 'start-ellipsis' | 'end-ellipsis';

// 가려지는 쪽이 이 수 이상일 때만 '…'으로 줄인다. 1~2쪽을 '…'으로 가리면 아끼는 칸이 거의 없다.
const MIN_HIDDEN_FOR_ELLIPSIS = 3;

// Figma DataGSMv2 "WF/Pagination" 설명의 표시 규칙을 옮겼다.
// - 첫 쪽, 끝 쪽, 현재 쪽과 그 앞뒤 1쪽은 항상 숫자로 보인다.
// - 그 사이에 가려지는 쪽이 3쪽 이상이면 '…' 한 칸, 1~2쪽이면 그 쪽들을 숫자로 보인다.
// 그래서 칸은 많아야 9개다(전체 9쪽의 5쪽처럼 양쪽에 2쪽씩 가려질 때 1~9가 모두 숫자다).
// page는 1부터 센다. 범위 밖의 page는 가까운 끝으로, totalPages가 1보다 작으면 1쪽으로 본다.
export const getPageItems = (page: number, totalPages: number): PageItem[] => {
  const total = Math.max(1, Math.floor(totalPages));
  const current = Math.min(Math.max(1, Math.floor(page)), total);
  const visible = [...new Set([1, current - 1, current, current + 1, total])]
    .filter((n) => n >= 1 && n <= total)
    .sort((a, b) => a - b);

  const items: PageItem[] = [];
  visible.forEach((n, index) => {
    const prev = visible[index - 1];
    if (prev !== undefined) {
      const hidden = n - prev - 1;
      if (hidden >= MIN_HIDDEN_FOR_ELLIPSIS) {
        items.push(n <= current ? 'start-ellipsis' : 'end-ellipsis');
      } else {
        for (let skipped = prev + 1; skipped < n; skipped += 1) items.push(skipped);
      }
    }
    items.push(n);
  });
  return items;
};
