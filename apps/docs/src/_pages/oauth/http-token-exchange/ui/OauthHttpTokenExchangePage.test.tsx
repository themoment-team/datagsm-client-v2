import { render, screen, within } from '@testing-library/react';
import { expect, it, vi } from 'vitest';

import { OauthHttpTokenExchangePage } from './OauthHttpTokenExchangePage';

vi.mock('next/navigation', () => ({ usePathname: () => '/oauth/http/token-exchange' }));
// Vitest는 .mdx를 컴파일하지 못해 본문을 바꿔 둔다. 본문 모양은 mdx-components.tsx가 정한다.
vi.mock('./OauthHttpTokenExchangeContent.mdx', () => ({ default: () => <p>본문</p> }));

it('토큰 교환 제목과 본문, OAuth > HTTP 아래 이동 경로를 그린다', () => {
  render(<OauthHttpTokenExchangePage />);

  expect(screen.getByRole('heading', { level: 1, name: '토큰 교환' })).toBeInTheDocument();
  expect(screen.getByText('본문')).toBeInTheDocument();
  const breadcrumb = screen.getByRole('navigation', { name: '현재 위치' });
  expect(
    within(breadcrumb)
      .getAllByRole('listitem')
      .map((item) => item.textContent),
  ).toEqual(['문서', 'OAuth', 'HTTP', '토큰 교환']);
});

it('예시 칸에 요청과 응답 코드 블록을 그린다', () => {
  render(<OauthHttpTokenExchangePage />);

  const aside = screen.getByRole('region', { name: '예시' });
  const blocks = within(aside).getAllByRole('figure');
  expect(blocks).toHaveLength(9);
  expect(blocks[0]).toHaveAccessibleName('cURL · PKCE');
  expect(blocks[0]?.querySelector('code')?.textContent).toContain('grant_type=authorization_code');
  expect(blocks.at(-1)).toHaveAccessibleName('응답 · 401');
});
