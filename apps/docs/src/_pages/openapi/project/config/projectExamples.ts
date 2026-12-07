import type { DocsExample } from '@/widgets/docs-page';

// Figma "Pane/예시"(1089:127609)의 코드 블록이다. 줄바꿈과 들여쓰기, 값은 Figma 그대로 둔다.
export const PROJECT_EXAMPLES: DocsExample[] = [
  {
    title: '요청 · cURL',
    code: [
      'curl -X GET "https://openapi.datagsm.kr/v1/projects?clubId=1&page=0&size=50" \\',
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
      '    "totalPages": 1,',
      '    "totalElements": 1,',
      '    "projects": [',
      '      {',
      '        "id": 1,',
      '        "name": "Hello, GSM",',
      '        "status": "ACTIVE",',
      '        "club": { "name": "더모먼트" }',
      '      }',
      '    ]',
      '  }',
      '}',
    ].join('\n'),
  },
];
