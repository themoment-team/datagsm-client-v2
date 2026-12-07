import type { DocsExample } from '@/widgets/docs-page';

// Figma "Pane/예시"(1089:130749)의 코드 블록이다. 줄바꿈과 들여쓰기를 Figma 그대로 둔다.
export const AI_HARNESS_EXAMPLES: DocsExample[] = [
  {
    title: '.harness/sync.yml · 고정 선택',
    code: [
      'enabled: true',
      'groups: []',
      'base_branch: develop',
      'overrides:',
      '  claude/skills/git-commit: true',
      '  claude/skills/react-conventions: true',
      '  claude/skills/the-sdk: "v1"',
    ].join('\n'),
  },
  {
    title: '.harness/sync.yml · 자동 수신',
    code: [
      'enabled: true',
      'groups:',
      '  - claude',
      '  - codex',
      'overrides:',
      '  claude/skills/api-design: false',
    ].join('\n'),
  },
];
