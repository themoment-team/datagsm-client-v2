import { render, screen, within } from '@testing-library/react';
import { expect, it, vi } from 'vitest';

import { OauthExamplesReactSpringBootKotlinPage } from './OauthExamplesReactSpringBootKotlinPage';

vi.mock('next/navigation', () => ({
  usePathname: () => '/oauth/examples/react-spring-boot-kotlin',
}));

it('React + Spring Boot (Kotlin) 제목과 본문, Examples 아래 이동 경로를 그린다', () => {
  render(<OauthExamplesReactSpringBootKotlinPage />);

  expect(
    screen.getByRole('heading', { level: 1, name: 'React + Spring Boot (Kotlin)' }),
  ).toBeInTheDocument();
  expect(screen.getByText('본문')).toBeInTheDocument();
  const breadcrumb = screen.getByRole('navigation', { name: '현재 위치' });
  expect(
    within(breadcrumb)
      .getAllByRole('listitem')
      .map((item) => item.textContent),
  ).toEqual(['문서', 'OAuth', 'Examples', 'React + Spring Boot (Kotlin)']);
});

it('예시 칸에 React와 Spring Boot 파일을 파일 이름 제목으로 차례로 그린다', () => {
  render(<OauthExamplesReactSpringBootKotlinPage />);

  const titles = [
    'hooks/useOAuthLogin.ts',
    'services/authApi.ts',
    'services/authFlow.ts',
    'services/apiClient.ts',
    'pages/LoginPage.tsx',
    'pages/CallbackPage.tsx',
    'controller/AuthController.kt',
    'service/OAuthService.kt',
    'service/UserService.kt',
    'service/JwtService.kt',
    'dto/DTOs.kt',
    'entity/User.kt',
    'repository/UserRepository.kt',
    'config/CorsConfig.kt',
    '.env (React)',
    'application.yml',
    '서버 환경 변수',
    'package.json',
    'build.gradle.kts',
  ];
  const blocks = within(screen.getByRole('region', { name: '예시' })).getAllByRole('figure');
  expect(blocks).toHaveLength(titles.length);
  titles.forEach((title, index) => expect(blocks[index]).toHaveAccessibleName(title));

  // client_secret은 서버 코드에만 있고 프론트엔드 코드에는 없다.
  expect(blocks[7]?.querySelector('code')?.textContent).toContain(
    '"client_secret" to clientSecret',
  );
  blocks.slice(0, 6).forEach((block) => {
    expect(block.querySelector('code')?.textContent).not.toContain('client_secret"');
    expect(block.querySelector('code')?.textContent).not.toContain('auth_token');
  });
  // v1에서 옮긴 콜백 처리와 API 호출도 토큰 대신 쿠키를 쓴다.
  expect(blocks[2]?.querySelector('code')?.textContent).toContain(
    "if (!savedState || params.get('state') !== savedState) return fail('invalid_state');",
  );
  expect(blocks[3]?.querySelector('code')?.textContent).toContain("credentials: 'include'");
  expect(blocks[3]?.querySelector('code')?.textContent).not.toContain('Bearer');
});
