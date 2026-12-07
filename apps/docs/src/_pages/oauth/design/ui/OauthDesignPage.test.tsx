import { render, screen, within } from '@testing-library/react';
import { expect, it, vi } from 'vitest';

import { OauthDesignPage } from './OauthDesignPage';

vi.mock('next/navigation', () => ({ usePathname: () => '/oauth/design' }));
// Vitest는 .mdx를 컴파일하지 못한다. 본문은 MDX가 정하므로 자리만 채운다.
vi.mock('./OauthDesignContent.mdx', () => ({ default: () => <p>본문</p> }));

it('로그인 버튼 디자인 가이드 제목과 본문, OAuth 아래 이동 경로를 그린다', () => {
  render(<OauthDesignPage />);

  expect(
    screen.getByRole('heading', { level: 1, name: '로그인 버튼 디자인 가이드' }),
  ).toBeInTheDocument();
  expect(screen.getByText('본문')).toBeInTheDocument();
  const breadcrumb = screen.getByRole('navigation', { name: '현재 위치' });
  expect(
    within(breadcrumb)
      .getAllByRole('listitem')
      .map((item) => item.textContent),
  ).toEqual(['문서', 'OAuth', 'Design 가이드']);
});

it('관련 문서 칸에 로고 내려받기 링크 둘과 PKCE 가이드 링크를 Figma 순서대로 그린다', () => {
  render(<OauthDesignPage />);

  const aside = screen.getByRole('region', { name: '관련 문서' });
  expect(
    within(aside)
      .getAllByRole('link')
      .map((link) => [link.textContent, link.getAttribute('href'), link.hasAttribute('download')]),
  ).toEqual([
    ['Pixel Logo 내려받기', '/images/docs/datagsm-pixel-logo.zip', true],
    ['Logotype 내려받기', '/images/docs/datagsm-logotype.zip', true],
    ['PKCE 가이드', '/oauth/pkce', false],
  ]);
});
