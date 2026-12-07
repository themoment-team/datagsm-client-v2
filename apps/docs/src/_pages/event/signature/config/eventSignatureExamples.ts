import type { DocsExample } from '@/widgets/docs-page';

// Figma "Pane/예시"(1089:130348)의 코드 블록이다. 줄바꿈과 들여쓰기를 Figma 그대로 둔다.
// require 줄 다음 빈 줄은 Figma 화면에 보이는 대로 한 줄만 둔다.
export const EVENT_SIGNATURE_EXAMPLES: DocsExample[] = [
  {
    title: '검증 예제 · Node.js',
    code: [
      "const crypto = require('crypto');",
      '',
      'function verify(body, header, secret) {',
      "  const sig = header.replace('sha256=', '');",
      "  const mac = crypto.createHmac('sha256', secret).update(body).digest('hex');",
      '  return crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(mac));',
      '}',
    ].join('\n'),
  },
];
