import { expect, it } from 'vitest';

import type { HarnessItem } from '../model/types';
import {
  getHarnessGroups,
  getHarnessItemName,
  groupHarnessItems,
  summarizeReceivedItems,
  toggleHarnessGroup,
} from './harnessItems';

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

it('자동으로 받을 도구는 항목이 속한 그룹을 서버 순서대로 모은다', () => {
  expect(
    getHarnessGroups([
      item('claude/skills/git-commit'),
      item('codex/config', { groups: ['codex'] }),
      item('nextjs/fsd/steiger-config', { groups: [] }),
      item('gemini/settings', { groups: ['gemini'] }),
    ]),
  ).toEqual([
    { id: 'claude', label: 'Claude' },
    { id: 'codex', label: 'Codex' },
    { id: 'gemini', label: 'Gemini' },
  ]);
});

it('도구를 더하면 그 그룹 항목을 고르고, 빼면 남은 그룹이 받지 않는 항목만 뺀다', () => {
  const items = [
    item('claude/skills/git-commit'),
    item('codex/config', { groups: ['codex'] }),
    item('shared/item', { groups: ['claude', 'codex'] }),
    item('nextjs/fsd/steiger-config', { groups: [] }),
  ];

  const added = toggleHarnessGroup(items, ['claude/skills/git-commit'], ['claude'], 'codex', true);
  expect(added).toEqual({
    groups: ['claude', 'codex'],
    selectedIds: ['claude/skills/git-commit', 'codex/config', 'shared/item'],
  });

  const removed = toggleHarnessGroup(
    items,
    [...added.selectedIds, 'nextjs/fsd/steiger-config'],
    added.groups,
    'claude',
    false,
  );
  expect(removed).toEqual({
    groups: ['codex'],
    selectedIds: ['codex/config', 'shared/item', 'nextjs/fsd/steiger-config'],
  });
});
