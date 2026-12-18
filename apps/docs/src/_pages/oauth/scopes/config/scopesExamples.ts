import type { DocsExample } from '@/widgets/docs-page';

// v1 문서(/oauth/scopes)의 코드 블록이다. Figma에 화면이 없다.
// scope 값은 공백으로 구분한 권한 범위 여러 개를 보여 주려고 인코딩하지 않은 채 둔다.
export const SCOPES_EXAMPLES: DocsExample[] = [
  {
    title: 'scope 값',
    code: 'openid datagsm:account_read datagsm:student_read',
  },
  {
    title: 'JavaScript · self_read 전환',
    code: [
      'const params = new URLSearchParams({',
      "  client_id: 'your-client-id',",
      "  redirect_uri: 'https://your-app.com/callback',",
      "  response_type: 'code',",
      "  scope: 'datagsm:account_read datagsm:student_read datagsm:club_read',",
      '  state,',
      '  code_challenge: codeChallenge,',
      "  code_challenge_method: 'S256',",
      '});',
    ].join('\n'),
  },
  {
    title: '콜백 · 동의 거부',
    code: [
      'https://your-app.com/callback',
      '  ?error=access_denied',
      '  &error_description=...',
      '  &state=<보낸 state>',
    ].join('\n'),
  },
  {
    title: 'JavaScript · 거부 처리',
    code: [
      'const params = new URLSearchParams(window.location.search);',
      '',
      "if (params.get('error') === 'access_denied') {",
      "  showMessage('권한에 동의해야 로그인할 수 있습니다.');",
      '}',
    ].join('\n'),
  },
];
