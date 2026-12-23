import { render, screen, within } from '@testing-library/react';
import { expect, it, vi } from 'vitest';

import { OauthSdkJavaPage } from './OauthSdkJavaPage';

vi.mock('next/navigation', () => ({ usePathname: () => '/oauth/sdk/java' }));

it('OAuth Java / Kotlin SDK 제목과 본문, OAuth > SDK 아래 이동 경로를 그린다', () => {
  render(<OauthSdkJavaPage />);

  expect(
    screen.getByRole('heading', { level: 1, name: 'OAuth Java / Kotlin SDK' }),
  ).toBeInTheDocument();
  expect(screen.getByText('본문')).toBeInTheDocument();
  const breadcrumb = screen.getByRole('navigation', { name: '현재 위치' });
  expect(
    within(breadcrumb)
      .getAllByRole('listitem')
      .map((item) => item.textContent),
  ).toEqual(['문서', 'OAuth', 'SDK', 'Java / Kotlin']);
});

it('예시 칸에 설치부터 Spring Boot 설정, 환경 변수까지 코드 블록을 차례로 그린다', () => {
  render(<OauthSdkJavaPage />);

  const aside = screen.getByRole('region', { name: '예시' });
  const blocks = within(aside).getAllByRole('figure');
  const titles = [
    'build.gradle.kts',
    'pom.xml',
    '클라이언트 만들기 · Java',
    '클라이언트 만들기 · Kotlin',
    '로그인과 토큰 교환 · Java',
    '로그인과 토큰 교환 · Kotlin',
    '사용자 데이터 조회 · Java',
    '사용자 데이터 조회 · Kotlin',
    'Client Credentials · Java',
    'OpenID Connect · Java',
    '예외 처리 · Java',
    'DataGsmOAuthConfig.java · Spring Boot',
    'application.yml',
    'AuthService.java · Spring Boot',
    '환경 변수 설정 · bash / PowerShell',
  ];
  expect(blocks).toHaveLength(titles.length);
  titles.forEach((title, index) => expect(blocks[index]).toHaveAccessibleName(title));

  const codeOf = (index: number) => blocks[index]?.querySelector('code')?.textContent;
  expect(codeOf(0)).toContain('io.github.themoment-team:datagsm-oauth-sdk-java:2.1.0');
  expect(codeOf(2)).toContain('try (client) { /* ... */ }');
  expect(codeOf(4)).toContain('client.exchangeCodeForToken(code, redirectUri, codeVerifier)');
  expect(codeOf(13)).toContain(
    'dataGsmOAuthClient.exchangeCodeForToken(code, redirectUri, codeVerifier)',
  );
  expect(codeOf(14)).toContain('export DATAGSM_CLIENT_SECRET="your-client-secret"');
  expect(codeOf(14)).toContain('$env:DATAGSM_CLIENT_SECRET="your-client-secret"');
});
