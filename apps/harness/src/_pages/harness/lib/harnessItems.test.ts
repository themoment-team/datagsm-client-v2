import { expect, it } from 'vitest';

import type { HarnessItem } from '../model/types';
import { getHarnessItemName, groupHarnessItems, summarizeReceivedItems } from './harnessItems';

const item = (id: string, overrides: Partial<HarnessItem> = {}): HarnessItem => ({
  id,
  domain: null,
  groups: ['claude'],
  selected: true,
  pinnedVersion: null,
  availableVersions: [],
  ...overrides,
});

it('도구·종류별로 서버 순서대로 묶고 Figma 이름을 붙인다', () => {
  const groups = groupHarnessItems([
    item('claude/skills/git-commit', { domain: 'COMMON' }),
    item('codex/config'),
    item('claude/skills/data-and-forms', { domain: 'FRONTEND' }),
    item('nextjs/fsd/steiger-config'),
  ]);

  expect(groups.map(({ key, label }) => [key, label])).toEqual([
    ['claude/skills', 'Claude · Skills'],
    ['codex/config', 'Codex · Config'],
    ['nextjs/fsd', 'Next.js · FSD'],
  ]);
});

it('묶음 안은 Frontend·Backend·공통 순서로 나누고 분류가 없는 항목은 마지막에 둔다', () => {
  const [group] = groupHarnessItems([
    item('claude/skills/a', { domain: 'COMMON' }),
    item('claude/skills/b'),
    item('claude/skills/c', { domain: 'FRONTEND' }),
    item('claude/skills/d', { domain: 'BACKEND' }),
  ]);

  expect(group?.sections.map(({ label, items }) => [label, items.map(getHarnessItemName)])).toEqual(
    [
      ['Frontend', ['c']],
      ['Backend', ['d']],
      ['공통', ['a']],
      [null, ['b']],
    ],
  );
});

it('이름이 없는 ID는 ID 그대로 보여 준다', () => {
  expect(getHarnessItemName(item('codex/config'))).toBe('codex/config');
  expect(getHarnessItemName(item('claude/skills/git-commit'))).toBe('git-commit');
});

it('받는 항목은 받는 것만 세고 Skills·Agents 말고는 도구별 한 줄로 합친다', () => {
  expect(
    summarizeReceivedItems([
      item('claude/skills/a'),
      item('claude/skills/b'),
      item('claude/skills/c', { selected: false }),
      item('claude/agents/d'),
      item('claude/hooks/e'),
      item('claude/settings/f'),
      item('gemini/settings/g'),
    ]),
  ).toEqual([
    { tool: 'Claude', kind: 'Skills', count: 2 },
    { tool: 'Claude', kind: 'Agents', count: 1 },
    { tool: 'Claude', kind: 'Hooks · Settings', count: 2 },
    { tool: 'Gemini', kind: 'Settings', count: 1 },
  ]);
});
