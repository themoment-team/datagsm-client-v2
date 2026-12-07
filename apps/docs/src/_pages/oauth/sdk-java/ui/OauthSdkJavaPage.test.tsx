import { render, screen, within } from '@testing-library/react';
import { expect, it, vi } from 'vitest';

import { OauthSdkJavaPage } from './OauthSdkJavaPage';

vi.mock('next/navigation', () => ({ usePathname: () => '/oauth/sdk/java' }));
// Vitest는 .mdx를 컴파일하지 못해 본문을 바꿔 둔다. 본문 모양은 mdx-components.tsx가 정한다.
vi.mock('./OauthSdkJavaContent.mdx', () => ({ default: () => <p>본문</p> }));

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

it('예시 칸에 설치부터 Spring Boot 설정까지 코드 블록을 차례로 그린다', () => {
  render(<OauthSdkJavaPage />);

  const aside = screen.getByRole('region', { name: '예시' });
  const blocks = within(aside).getAllByRole('figure');
  expect(blocks).toHaveLength(13);
  expect(blocks[0]).toHaveAccessibleName('build.gradle.kts');
  expect(blocks[1]).toHaveAccessibleName('pom.xml');
  expect(blocks[2]).toHaveAccessibleName('클라이언트 만들기 · Java');
  expect(blocks[4]).toHaveAccessibleName('로그인과 토큰 교환 · Java');
  expect(blocks[6]).toHaveAccessibleName('사용자 데이터 조회 · Java');
  expect(blocks[8]).toHaveAccessibleName('Client Credentials · Java');
  expect(blocks[9]).toHaveAccessibleName('OpenID Connect · Java');
  expect(blocks[10]).toHaveAccessibleName('예외 처리 · Java');
  expect(blocks[12]).toHaveAccessibleName('application.yml');
  expect(blocks[0]?.querySelector('code')?.textContent).toContain(
    'io.github.themoment-team:datagsm-oauth-sdk-java:2.1.0',
  );
  expect(blocks[4]?.querySelector('code')?.textContent).toContain(
    'client.exchangeCodeForToken(code, redirectUri, codeVerifier)',
  );
});
