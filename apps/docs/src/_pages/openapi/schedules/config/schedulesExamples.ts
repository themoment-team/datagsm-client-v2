import type { DocsExample } from '@/widgets/docs-page';

// Figma "Pane/예시"(1089:128304)의 코드 블록이다. 줄바꿈과 들여쓰기, 값은 Figma 그대로 둔다.
export const SCHEDULES_EXAMPLES: DocsExample[] = [
  {
    title: '요청 · cURL',
    code: [
      'curl -X GET "https://openapi.datagsm.kr/v1/neis/schedules?date=2025-12-15" \\',
      '  -H "X-API-KEY: <API 키>"',
    ].join('\n'),
  },
  {
    title: '응답 · 200',
    code: [
      '{',
      '  "status": "OK",',
      '  "code": 200,',
      '  "message": "OK",',
      '  "data": {',
      '    "schedules": [',
      '      {',
      '        "scheduleId": "7430310_20251215",',
      '        "date": "2025-12-15",',
      '        "eventName": "2학기 기말고사"',
      '      }',
      '    ]',
      '  }',
      '}',
    ].join('\n'),
  },
];
