import { render, screen, within } from '@testing-library/react';
import { expect, it, vi } from 'vitest';

import { OauthExamplesNextjsSpringBootPage } from './OauthExamplesNextjsSpringBootPage';

vi.mock('next/navigation', () => ({ usePathname: () => '/oauth/examples/nextjs-spring-boot' }));

it('Next.js + Spring Boot 제목과 본문, Examples 아래 이동 경로를 그린다', () => {
  render(<OauthExamplesNextjsSpringBootPage />);

  expect(
    screen.getByRole('heading', { level: 1, name: 'Next.js + Spring Boot' }),
  ).toBeInTheDocument();
  expect(screen.getByText('본문')).toBeInTheDocument();
  const breadcrumb = screen.getByRole('navigation', { name: '현재 위치' });
  expect(
    within(breadcrumb)
      .getAllByRole('listitem')
      .map((item) => item.textContent),
  ).toEqual(['문서', 'OAuth', 'Examples', 'Next.js + Spring Boot']);
});

it('예시 칸에 Next.js와 Spring Boot 파일을 파일 이름 제목으로 차례로 그린다', () => {
  render(<OauthExamplesNextjsSpringBootPage />);

  const titles = [
    'pages/login.tsx',
    'pages/callback.tsx',
    'pages/api/auth/callback.ts',
    'pages/api/auth/me.ts',
    'pages/api/auth/logout.ts',
    'controller/AuthController.java',
    'service/OAuthService.java',
    'service/UserService.java',
    'service/JwtService.java',
    'dto/OAuthCallbackRequest.java',
    'dto/TokenResponse.java',
    'dto/DataGsmUserInfo.java',
    'dto/AuthResponse.java',
    'dto/UserInfoResponse.java',
    'entity/User.java',
    'repository/UserRepository.java',
    '.env.local',
    'application.yml',
    'package.json',
    'pom.xml',
    '실행',
  ];
  const blocks = within(screen.getByRole('region', { name: '예시' })).getAllByRole('figure');
  expect(blocks).toHaveLength(titles.length);
  titles.forEach((title, index) => expect(blocks[index]).toHaveAccessibleName(title));

  // 자체 JWT는 브라우저 저장소가 아니라 HttpOnly 쿠키에 둔다.
  const callbackRoute = blocks[2]?.querySelector('code')?.textContent;
  expect(callbackRoute).toContain('HttpOnly');
  expect(blocks[1]?.querySelector('code')?.textContent).not.toContain('auth_token');
  // v1에서 옮긴 Next.js package.json
  expect(blocks[18]?.querySelector('code')?.textContent).toContain('"next": "^14.2.0"');
});
