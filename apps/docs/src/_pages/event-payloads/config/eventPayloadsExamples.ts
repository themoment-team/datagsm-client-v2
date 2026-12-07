import type { DocsExample } from '@/widgets/docs-page';

// Figma "Pane/예시"(1089:130170)의 코드 블록이다. 줄바꿈과 들여쓰기를 Figma 그대로 둔다.
// Figma 디자인 데이터의 글자 값은 작은따옴표지만 화면은 큰따옴표라서 JSON에 맞게 큰따옴표로 적는다.
export const EVENT_PAYLOADS_EXAMPLES: DocsExample[] = [
  {
    title: '페이로드 예',
    code: [
      '{',
      '  "id": "evt_3f1c9a2b7d4e4f6a8b0c1d2e3f4a5b6c",',
      '  "event": "student.updated",',
      '  "timestamp": "2026-08-02T09:30:00Z",',
      '  "data": {',
      '    "old": [{ "index": 0, "object": { "room": "312" } }],',
      '    "new": [{ "index": 0, "object": { "room": "315" } }]',
      '  }',
      '}',
    ].join('\n'),
  },
];
