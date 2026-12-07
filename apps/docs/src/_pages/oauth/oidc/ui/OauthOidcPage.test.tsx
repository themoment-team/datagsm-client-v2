import { render, screen, within } from '@testing-library/react';
import { expect, it, vi } from 'vitest';

import { OauthOidcPage } from './OauthOidcPage';

vi.mock('next/navigation', () => ({ usePathname: () => '/oauth/oidc' }));
// Vitest는 .mdx를 컴파일하지 못해 본문을 바꿔 둔다. 본문 모양은 mdx-components.tsx가 정한다.
vi.mock('./OauthOidcContent.mdx', () => ({ default: () => <p>본문</p> }));

it('OIDC 가이드 제목과 본문, OAuth 아래 이동 경로를 그린다', () => {
  render(<OauthOidcPage />);

  expect(screen.getByRole('heading', { level: 1, name: 'OIDC 가이드' })).toBeInTheDocument();
  expect(screen.getByText('본문')).toBeInTheDocument();
  const breadcrumb = screen.getByRole('navigation', { name: '현재 위치' });
  expect(
    within(breadcrumb)
      .getAllByRole('listitem')
      .map((item) => item.textContent),
  ).toEqual(['문서', 'OAuth', 'OIDC 가이드']);
});

it('예시 칸에 Discovery 응답부터 라이브러리 설정까지 코드 블록을 차례로 그린다', () => {
  render(<OauthOidcPage />);

  const aside = screen.getByRole('region', { name: '예시' });
  const blocks = within(aside).getAllByRole('figure');
  expect(blocks).toHaveLength(7);
  expect(blocks[0]).toHaveAccessibleName('Discovery 응답 · 200');
  expect(blocks[1]).toHaveAccessibleName('인가 요청 · openid');
  expect(blocks[2]).toHaveAccessibleName('id_token 페이로드');
  expect(blocks[3]).toHaveAccessibleName('JavaScript · id_token 검증 (jose)');
  expect(blocks[4]).toHaveAccessibleName('NextAuth (Auth.js) · auth.ts');
  expect(blocks[5]).toHaveAccessibleName('openid-client');
  expect(blocks[6]).toHaveAccessibleName('Spring Security · application.yml');
  expect(blocks[0]?.querySelector('code')?.textContent).toContain(
    '"code_challenge_methods_supported": ["S256"]',
  );
  expect(blocks[1]?.querySelector('code')?.textContent).toContain('&nonce=n-0S6_WzA2Mj');
});
