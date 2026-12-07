import { render, screen, within } from '@testing-library/react';
import { expect, it, vi } from 'vitest';

import { OauthOverviewPage } from './OauthOverviewPage';

vi.mock('next/navigation', () => ({ usePathname: () => '/oauth' }));
// Vitest는 .mdx를 컴파일하지 못해 본문을 바꿔 둔다. 본문 모양은 mdx-components.tsx가 정한다.
vi.mock('./OauthOverviewContent.mdx', () => ({ default: () => <p>본문</p> }));

it('OAuth 제목과 본문, OAuth 개요 이동 경로를 그린다', () => {
  render(<OauthOverviewPage />);

  expect(screen.getByRole('heading', { level: 1, name: 'OAuth' })).toBeInTheDocument();
  expect(screen.getByText('본문')).toBeInTheDocument();
  const breadcrumb = screen.getByRole('navigation', { name: '현재 위치' });
  expect(
    within(breadcrumb)
      .getAllByRole('listitem')
      .map((item) => item.textContent),
  ).toEqual(['문서', 'OAuth', '개요']);
});

it('바로 가기 칸에 OAuth 아래 문서 링크를 차례로 그린다', () => {
  render(<OauthOverviewPage />);

  const aside = screen.getByRole('region', { name: '바로 가기' });
  expect(
    within(aside)
      .getAllByRole('link')
      .map((link) => [link.textContent, link.getAttribute('href')]),
  ).toEqual([
    ['PKCE 가이드', '/oauth/pkce'],
    ['권한 범위', '/oauth/scopes'],
    ['OIDC 가이드', '/oauth/oidc'],
    ['OAuth HTTP API', '/oauth/http'],
    ['OAuth SDK', '/oauth/sdk'],
    ['OAuth Examples', '/oauth/examples'],
  ]);
});
