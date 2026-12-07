import type { DocsExample } from '@/widgets/docs-page';

// Figma "Pane/예시"(1089:127117)의 코드 블록이다. 줄바꿈과 들여쓰기를 Figma 그대로 둔다.
export const STUDENT_EXAMPLES: DocsExample[] = [
  {
    title: '요청 · cURL',
    code: [
      'curl -X GET "https://openapi.datagsm.kr/v1/students?grade=2" \\',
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
      '    "students": [',
      '      {',
      '        "id": 1,',
      '        "name": "김유찬",',
      '        "grade": 2,',
      '        "classNum": 1,',
      '        "number": 7,',
      '        "major": "SW_DEVELOPMENT"',
      '      }',
      '    ]',
      '  }',
      '}',
    ].join('\n'),
  },
];
