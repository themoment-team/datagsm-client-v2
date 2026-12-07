import type { DocsExample } from '@/widgets/docs-page';

// Figma "Pane/예시"(1089:126877)의 코드 블록이다. 줄바꿈과 들여쓰기를 Figma 그대로 둔다.
export const HTTP_EXAMPLES: DocsExample[] = [
  {
    title: '공통 응답 구조',
    code: [
      '{',
      '  "status": "OK",',
      '  "code": 200,',
      '  "message": "OK",',
      '  "data": { }',
      '}',
    ].join('\n'),
  },
  {
    title: '오류 응답 · 401',
    code: [
      '{',
      '  "status": "UNAUTHORIZED",',
      '  "code": 401,',
      '  "message": "API 키가 유효하지 않거나 만료되었습니다"',
      '}',
    ].join('\n'),
  },
];
