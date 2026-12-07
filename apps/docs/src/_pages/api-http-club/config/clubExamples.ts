import type { DocsExample } from '@/widgets/docs-page';

// Figma "Pane/예시"(1089:127363)의 코드 블록이다. 줄바꿈과 들여쓰기, 값은 Figma 그대로 둔다.
export const CLUB_EXAMPLES: DocsExample[] = [
  {
    title: '요청 · cURL',
    code: [
      'curl -X GET "https://openapi.datagsm.kr/v1/clubs?clubType=MAJOR_CLUB&page=0&size=50" \\',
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
      '    "clubs": [',
      '      {',
      '        "id": 1,',
      '        "name": "더모먼트",',
      '        "type": "MAJOR_CLUB",',
      '        "leader": { "name": "강태현" }',
      '      }',
      '    ]',
      '  }',
      '}',
    ].join('\n'),
  },
];
