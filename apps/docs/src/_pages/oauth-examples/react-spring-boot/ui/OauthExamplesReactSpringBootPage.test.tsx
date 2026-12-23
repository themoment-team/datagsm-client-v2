import { render, screen, within } from '@testing-library/react';
import { expect, it, vi } from 'vitest';

import { OauthExamplesReactSpringBootPage } from './OauthExamplesReactSpringBootPage';

vi.mock('next/navigation', () => ({ usePathname: () => '/oauth/examples/react-spring-boot' }));

it('React + Spring Boot (BFF) 제목과 본문, Examples 아래 이동 경로를 그린다', () => {
  render(<OauthExamplesReactSpringBootPage />);

  expect(
    screen.getByRole('heading', { level: 1, name: 'React + Spring Boot (BFF)' }),
  ).toBeInTheDocument();
  expect(screen.getByText('본문')).toBeInTheDocument();
  const breadcrumb = screen.getByRole('navigation', { name: '현재 위치' });
  expect(
    within(breadcrumb)
      .getAllByRole('listitem')
      .map((item) => item.textContent),
  ).toEqual(['문서', 'OAuth', 'Examples', 'React + Spring Boot (BFF)']);
});

it('예시 칸에 백엔드와 프론트엔드 파일을 파일 이름 제목으로 차례로 그린다', () => {
  render(<OauthExamplesReactSpringBootPage />);

  const titles = [
    'build.gradle.kts',
    'service/PkceService.kt',
    'service/OAuthService.kt',
    'dto/TokenResponse.kt',
    'controller/AuthController.kt',
    'config/SecurityConfig.kt',
    'application.properties',
    '.env',
    'hooks/useAuth.ts',
    'components/LoginButton.tsx',
    'components/UserProfile.tsx',
    'App.tsx',
    'test/service/PkceServiceTest.kt',
    'hooks/__tests__/useAuth.test.ts',
    '실행',
  ];
  const blocks = within(screen.getByRole('region', { name: '예시' })).getAllByRole('figure');
  expect(blocks).toHaveLength(titles.length);
  titles.forEach((title, index) => expect(blocks[index]).toHaveAccessibleName(title));

  // PKCE 코드 교환은 client_secret 없이 code_verifier를 보낸다.
  const oauthService = blocks[2]?.querySelector('code')?.textContent;
  expect(oauthService).toContain('"code_verifier" to codeVerifier');
  expect(oauthService).not.toContain('"client_secret"');
  // 콜백은 error보다 state를 먼저 확인한다.
  expect(blocks[4]?.querySelector('code')?.textContent).toContain(
    'if (savedState == null || state != savedState)',
  );
  // v1에서 옮긴 useAuth 테스트는 401 뒤 갱신을 확인한다.
  expect(blocks[13]?.querySelector('code')?.textContent).toContain("API_BASE_URL + '/refresh'");
});
