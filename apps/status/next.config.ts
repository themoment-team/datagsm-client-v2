import type { NextConfig } from 'next';

// 환경 변수를 dev·build 시작 시점에 검증한다. 값이 없으면 여기서 바로 실패한다.
import './src/shared/config';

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
};

export default nextConfig;
