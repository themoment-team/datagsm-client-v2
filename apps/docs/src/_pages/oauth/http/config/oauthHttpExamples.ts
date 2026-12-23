import type { DocsExample } from '@/widgets/docs-page';

// Figma "Pane/예시"(1089:129561)의 코드 블록이다. 줄바꿈과 들여쓰기를 Figma 그대로 둔다.
// 토큰 응답은 서버 Oauth2TokenResDto에 맞춰 token_type·id_token을 더하고 scope를 account_read로 바꿨다(Figma와 다름).
// '인가 URL', '토큰 교환 · Basic 인증 (-u)', '사용자 데이터 조회 · cURL'은 v1 문서 oauth/http의 '기본 요청 예시'에서 옮겼다.
// 마지막 두 오류 응답은 v1 문서 oauth/http의 '오류 형식'에서 옮겼고, 메시지는 서버 Oauth2TokenServiceImpl·JwtAuthenticationFilter와 같다.
export const OAUTH_HTTP_EXAMPLES: DocsExample[] = [
  {
    title: '인가 URL',
    code: [
      'GET https://oauth.authorization.datagsm.kr/v1/oauth/authorize',
      '  ?client_id=your-client-id',
      '  &redirect_uri=https%3A%2F%2Fyour-app.com%2Fcallback',
      '  &response_type=code',
      '  &state=random-state-value',
      '  &scope=datagsm%3Aaccount_read%20datagsm%3Astudent_read',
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
      '  "client_secret": "<클라이언트 시크릿>",',
      '  "redirect_uri": "https://your-app.com/callback"',
      '}',
    ].join('\n'),
  },
  {
    title: '토큰 교환 · Basic 인증 (-u)',
    code: [
      'curl -X POST "https://oauth.authorization.datagsm.kr/v1/oauth/token" \\',
      '  -u "your-client-id:your-client-secret" \\',
      '  -d "grant_type=authorization_code" \\',
      '  -d "code=abc123def456" \\',
      '  --data-urlencode "redirect_uri=https://your-app.com/callback"',
    ].join('\n'),
  },
  {
    title: '토큰 응답 · 200',
    code: [
      '{',
      '  "access_token": "eyJhbGciOi...",',
      '  "token_type": "Bearer",',
      '  "refresh_token": "dGhpcyBpcy...",',
      '  "expires_in": 3600,',
      '  "scope": "datagsm:account_read",',
      '  "id_token": null',
      '}',
    ].join('\n'),
  },
  {
    title: '사용자 데이터 조회 · cURL',
    code: [
      'curl -X GET "https://oauth.resource.datagsm.kr/userinfo" \\',
      '  -H "Authorization: Bearer eyJhbGciOiJSUzI1NiIsImtpZCI6Ii4uLiJ9..."',
    ].join('\n'),
  },
  {
    title: '토큰 오류 응답 · 400',
    code: [
      '{',
      '  "error": "invalid_request",',
      '  "error_description": "code 파라미터가 필요합니다."',
      '}',
    ].join('\n'),
  },
  {
    title: '사용자 데이터 조회 오류 · 401',
    code: [
      '{',
      '  "status": "401 UNAUTHORIZED",',
      '  "code": 401,',
      '  "message": "만료된 토큰입니다."',
      '}',
    ].join('\n'),
  },
];
