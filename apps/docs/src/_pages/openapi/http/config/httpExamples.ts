import type { DocsExample } from '@/widgets/docs-page';

// Figma "Pane/예시"(1089:126877)의 코드 블록이다. 줄바꿈과 들여쓰기는 Figma를 따른다.
// status 값과 오류 메시지는 서버(CommonApiResponse, ApiKeyAuthenticationFilter, RateLimitFilter)에 맞췄고,
// 429 블록은 v1(api/http)의 Rate Limiting 내용을 옮겨 더했다.
// 404 블록은 v1(api/http)의 오류 응답 예시를 옮겼고, 메시지는 서버 DeleteClubServiceImpl·ModifyClubServiceImpl과 같다.
// '요청 · cURL'은 v1(api/http)의 '요청 예시'를 옮겼고, 키 자리 표시는 다른 OpenAPI 문서와 같은 <API 키>로 바꿨다.
export const HTTP_EXAMPLES: DocsExample[] = [
  {
    title: '요청 · cURL',
    code: [
      'curl -X GET "https://openapi.datagsm.kr/v1/students?grade=1&classNum=1" \\',
      '  -H "X-API-KEY: <API 키>"',
    ].join('\n'),
  },
  {
    title: '공통 응답 구조',
    code: [
      '{',
      '  "status": "200 OK",',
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
      '  "status": "401 UNAUTHORIZED",',
      '  "code": 401,',
      '  "message": "만료된 API Key입니다."',
      '}',
    ].join('\n'),
  },
  {
    title: '오류 응답 · 404',
    code: [
      '{',
      '  "status": "404 NOT_FOUND",',
      '  "code": 404,',
      '  "message": "동아리를 찾을 수 없습니다."',
      '}',
    ].join('\n'),
  },
  {
    title: '오류 응답 · 429',
    code: [
      'HTTP/1.1 429 Too Many Requests',
      'X-RateLimit-Limit: 100',
      'X-RateLimit-Remaining: 0',
      'Retry-After: 42',
      '',
      '{',
      '  "status": "429 TOO_MANY_REQUESTS",',
      '  "code": 429,',
      '  "message": "API 요청 제한을 초과했습니다. 42초 후에 다시 시도해주세요."',
      '}',
    ].join('\n'),
  },
];
