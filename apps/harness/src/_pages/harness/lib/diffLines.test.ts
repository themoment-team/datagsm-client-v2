import { expect, it } from 'vitest';

import { diffLines } from './diffLines';

it('같은 줄은 그대로, 바뀐 줄은 추가·삭제로 나눈다', () => {
  expect(
    diffLines(
      'enabled: true\ngroups:\n  - claude\n',
      'enabled: false\ngroups:\n  - claude\n  - codex\n',
    ),
  ).toEqual([
    { type: 'remove', text: 'enabled: true' },
    { type: 'add', text: 'enabled: false' },
    { type: 'same', text: 'groups:' },
    { type: 'same', text: '  - claude' },
    { type: 'add', text: '  - codex' },
  ]);
});

it('지금 파일이 없으면 모든 줄이 추가다', () => {
  expect(diffLines(null, 'enabled: true\n')).toEqual([{ type: 'add', text: 'enabled: true' }]);
});
