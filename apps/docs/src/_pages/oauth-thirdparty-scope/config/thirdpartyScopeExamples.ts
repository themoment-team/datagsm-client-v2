import type { DocsExample } from '@/widgets/docs-page';

// Figma "Pane/예시"(1089:129193)의 코드 블록이다. 줄바꿈과 들여쓰기를 Figma 그대로 둔다.
// scope 값은 공백으로 구분한 권한 범위 여러 개를 보여 주려고 인코딩하지 않은 채 둔다.
export const THIRDPARTY_SCOPE_EXAMPLES: DocsExample[] = [
  {
    title: '인가 요청 · 권한 범위 여러 개',
    code: [
      'GET /v1/oauth/authorize?client_id=your-client-id',
      '  &redirect_uri=https://your-app.com/callback',
      '  &response_type=code',
      '  &scope=datagsm:self_read 7a1e5c3b:meal-alert.read',
    ].join('\n'),
  },
];
