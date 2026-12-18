import type { DocsExample } from '@/widgets/docs-page';

// Figma "Pane/예시"(1089:129193)의 코드 블록이다. 줄바꿈과 들여쓰기를 Figma 그대로 둔다.
// scope 값은 공백으로 구분한 권한 범위 여러 개를 보여 주려고 인코딩하지 않은 채 둔다.
// Figma 값(datagsm:self_read 7a1e5c3b:meal-alert.read)은 서버 규칙과 맞지 않아 바꿨다.
// - self_read는 권장하지 않는 권한 범위라 account_read로 바꿨다.
// - scopeName에는 점(.)을 쓸 수 없고(^[a-z0-9_-]+$), Application ID는 UUID다.
// 'Access Token 페이로드'와 'JavaScript · 서명과 권한 범위 확인'은 Figma에 없고 v1 문서에서 옮겼다.
export const THIRDPARTY_SCOPE_EXAMPLES: DocsExample[] = [
  {
    title: '인가 요청 · 권한 범위 여러 개',
    code: [
      'GET /v1/oauth/authorize?client_id=your-client-id',
      '  &redirect_uri=https://your-app.com/callback',
      '  &response_type=code',
      '  &scope=datagsm:account_read 7a1e5c3b-2f4d-4c1a-9b8e-3d5f6a7b8c9d:meal-alert',
    ].join('\n'),
  },
  {
    title: 'Access Token 페이로드',
    code: [
      '{',
      '  "sub": "user@gsm.hs.kr",',
      '  "role": "USER",',
      '  "clientId": "your-client-id",',
      '  "scopes": [',
      '    "datagsm:account_read",',
      '    "7a1e5c3b-2f4d-4c1a-9b8e-3d5f6a7b8c9d:meal-alert"',
      '  ],',
      '  "iat": 1712000000,',
      '  "exp": 1712003600',
      '}',
    ].join('\n'),
  },
  {
    title: 'JavaScript · 서명과 권한 범위 확인',
    code: [
      "import { createRemoteJWKSet, jwtVerify } from 'jose';",
      '',
      'const jwks = createRemoteJWKSet(',
      "  new URL('https://oauth.authorization.datagsm.kr/v1/oauth/jwks'),",
      ');',
      '',
      "const { payload } = await jwtVerify(accessToken, jwks, { algorithms: ['RS256'] });",
      '',
      "const scope = '7a1e5c3b-2f4d-4c1a-9b8e-3d5f6a7b8c9d:meal-alert';",
      'if (!payload.scopes.includes(scope)) {',
      "  throw new Error('권한 범위가 없습니다.');",
      '}',
    ].join('\n'),
  },
];
