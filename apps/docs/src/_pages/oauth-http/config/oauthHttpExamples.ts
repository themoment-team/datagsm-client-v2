import type { DocsExample } from '@/widgets/docs-page';

// Figma "Pane/예시"(1089:129561)의 코드 블록이다. 줄바꿈과 들여쓰기를 Figma 그대로 둔다.
export const OAUTH_HTTP_EXAMPLES: DocsExample[] = [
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
      '  "client_secret": "<클라이언트 시크릿>",',
      '  "redirect_uri": "https://your-app.com/callback"',
      '}',
    ].join('\n'),
  },
  {
    title: '토큰 응답 · 200',
    code: [
      '{',
      '  "access_token": "eyJhbGciOi...",',
      '  "refresh_token": "dGhpcyBpcy...",',
      '  "expires_in": 3600,',
      '  "scope": "datagsm:self_read"',
      '}',
    ].join('\n'),
  },
];
