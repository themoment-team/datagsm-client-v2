export interface DiffLine {
  type: 'same' | 'add' | 'remove';
  text: string;
}

// 지금 .harness/sync.yml과 바뀐 뒤 내용을 줄 단위로 비교한다(가장 긴 공통 부분열). 파일이 몇십 줄이라 단순한 방법으로 충분하다.
// 파일이 없으면(before가 null) 모든 줄이 추가다.
export const diffLines = (before: string | null, after: string): DiffLine[] => {
  const toLines = (value: string) => value.replace(/\n$/, '').split('\n');
  const a = before === null ? [] : toLines(before);
  const b = toLines(after);
  // lcs[i][j]: a[i..]와 b[j..]의 공통 부분열 길이
  const lcs = Array.from({ length: a.length + 1 }, () => new Array<number>(b.length + 1).fill(0));

  for (let i = a.length - 1; i >= 0; i -= 1) {
    for (let j = b.length - 1; j >= 0; j -= 1) {
      lcs[i]![j] =
        a[i] === b[j] ? lcs[i + 1]![j + 1]! + 1 : Math.max(lcs[i + 1]![j]!, lcs[i]![j + 1]!);
    }
  }

  const lines: DiffLine[] = [];
  let i = 0;
  let j = 0;

  while (i < a.length && j < b.length) {
    if (a[i] === b[j]) {
      lines.push({ type: 'same', text: a[i]! });
      i += 1;
      j += 1;
    } else if (lcs[i + 1]![j]! >= lcs[i]![j + 1]!) {
      lines.push({ type: 'remove', text: a[i]! });
      i += 1;
    } else {
      lines.push({ type: 'add', text: b[j]! });
      j += 1;
    }
  }

  lines.push(...a.slice(i).map((text) => ({ type: 'remove' as const, text })));
  lines.push(...b.slice(j).map((text) => ({ type: 'add' as const, text })));

  return lines;
};
