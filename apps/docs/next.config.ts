import createMDX from '@next/mdx';
import type { NextConfig } from 'next';

import { env } from './src/shared/config';

const nextConfig: NextConfig = {
  reactCompiler: true,
  poweredByHeader: false,

  // 모든 응답에 기본 보안 헤더를 적용한다. CSP는 서비스별 정책으로 따로 정한다.
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          { key: 'Strict-Transport-Security', value: 'max-age=63072000; includeSubDomains' },
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'X-Frame-Options', value: 'DENY' },
          { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
        ],
      },
    ];
  },

  transpilePackages: ['@datagsm/core'],

  // AGENTS.md는 이 프로젝트가 직접 관리한다. next dev가 내용을 덧붙이지 않게 한다.
  agentRules: false,

  // rewrite·redirect·headers의 source를 대소문자까지 맞춘다(기본은 구분하지 않는다).
  // 기본값이면 /BACKEND/*가 proxy matcher('/backend/:path*')를 건너뛰고 rewrite로 넘어가
  // 토큰 쿠키를 그대로 API 서버에 보내고 Origin 검사도 받지 않는다. 모든 앱에 같게 둔다.
  experimental: {
    caseSensitiveRoutes: true,
  },

  // 브라우저의 /backend/* 요청을 API 서버로 넘긴다. /api/*는 Route Handler용으로 남겨 둔다.
  async rewrites() {
    return [
      {
        source: '/backend/:path*',
        destination: `${env.API_BASE_URL}/:path*`,
      },
    ];
  },
};

// 문서 본문(core entities/doc의 .mdx)을 컴파일한다. 문서 본문을 쓰는 앱(docs, client)에만 두고, 두 앱에 같게 둔다.
// Turbopack은 함수를 넘기지 못해서 remark 플러그인을 이름 문자열로 적는다. 이름은 .mdx 파일 폴더에서 찾으므로 core 의존성이다.
// 요소 모양은 core DocBody·DocContent가 components로 직접 넘기므로 mdx-components.tsx(providerImportSource)를 끈다. Turbopack 설정은 JSON으로 넘어가 undefined가 빠지므로 null로 적는다.
const withMDX = createMDX({
  options: {
    remarkPlugins: ['remark-gfm'],
    providerImportSource: null,
  },
});

export default withMDX(nextConfig);
