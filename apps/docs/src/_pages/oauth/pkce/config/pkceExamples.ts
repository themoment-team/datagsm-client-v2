import type { DocsExample } from '@/widgets/docs-page';

// Figma "Pane/예시"(905:3620)의 코드 블록이다. 줄바꿈과 들여쓰기를 Figma 그대로 둔다.
// 토큰 교환에는 Figma에 없던 client_id와 redirect_uri를 더했다. 서버가 둘 다 요구한다
// (Oauth2TokenServiceImpl: client_id가 없으면 invalid_request, 인가 요청의 redirect_uri와 다르거나 없으면 오류).
export const PKCE_EXAMPLES: DocsExample[] = [
  {
    title: '인가 요청',
    code: [
      'GET /v1/oauth/authorize?client_id=your-client-id',
      '  &redirect_uri=https%3A%2F%2Fyour-app.com%2Fcallback',
      '  &response_type=code',
      '  &code_challenge=E9Melhoa2OwvFrEMTJguCHaoeK1t8URWbuGJSstw-cM',
      '  &code_challenge_method=S256',
    ].join('\n'),
  },
  {
    title: '토큰 교환',
    code: [
      'POST /v1/oauth/token',
      'Content-Type: application/json',
      '',
      '{',
      '  "grant_type": "authorization_code",',
      '  "code": "<인가 코드>",',
      '  "client_id": "your-client-id",',
      '  "redirect_uri": "https://your-app.com/callback",',
      '  "code_verifier": "<보관한 code_verifier>"',
      '}',
    ].join('\n'),
  },
];
