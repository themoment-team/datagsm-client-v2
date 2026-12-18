import type { DocsExample } from '@/widgets/docs-page';

// v1 문서 oauth/http/client-credentials의 예시 코드다.
export const OAUTH_HTTP_CLIENT_CREDENTIALS_EXAMPLES: DocsExample[] = [
  {
    title: 'cURL · Basic 헤더',
    code: [
      'curl -X POST "https://oauth.authorization.datagsm.kr/v1/oauth/token" \\',
      '  -u "your-client-id:your-client-secret" \\',
      '  -d "grant_type=client_credentials" \\',
      '  -d "scope=your-application-id:profile"',
    ].join('\n'),
  },
  {
    title: 'cURL · JSON',
    code: [
      'curl -X POST "https://oauth.authorization.datagsm.kr/v1/oauth/token" \\',
      '  -H "Content-Type: application/json" \\',
      "  -d '{",
      '    "grant_type": "client_credentials",',
      '    "client_id": "your-client-id",',
      '    "client_secret": "your-client-secret",',
      '    "scope": "your-application-id:profile"',
      "  }'",
    ].join('\n'),
  },
  {
    title: '응답 · 200',
    code: [
      '{',
      '  "access_token": "eyJhbGciOiJSUzI1NiIsImtpZCI6Ii4uLiJ9...",',
      '  "token_type": "Bearer",',
      '  "expires_in": 3600,',
      '  "refresh_token": null,',
      '  "scope": "your-application-id:profile",',
      '  "id_token": null',
      '}',
    ].join('\n'),
  },
  {
    title: 'Access Token 클레임',
    code: [
      '{',
      '  "sub": "your-client-id",',
      '  "clientId": "your-client-id",',
      '  "scopes": ["your-application-id:profile"],',
      '  "grant_type": "client_credentials",',
      '  "iat": 1712000000,',
      '  "exp": 1712003600',
      '}',
    ].join('\n'),
  },
  {
    title: '응답 · 401',
    code: [
      '{',
      '  "error": "invalid_client",',
      '  "error_description": "클라이언트 인증에 실패했습니다."',
      '}',
    ].join('\n'),
  },
];
