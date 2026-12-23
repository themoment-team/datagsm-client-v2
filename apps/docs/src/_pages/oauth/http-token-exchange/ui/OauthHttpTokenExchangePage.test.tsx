import { render, screen, within } from '@testing-library/react';
import { expect, it, vi } from 'vitest';

import { OauthHttpTokenExchangePage } from './OauthHttpTokenExchangePage';

vi.mock('next/navigation', () => ({ usePathname: () => '/oauth/http/token-exchange' }));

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

it('예시 칸에 요청과 응답 코드 블록을 차례로 그린다', () => {
  render(<OauthHttpTokenExchangePage />);

  const aside = screen.getByRole('region', { name: '예시' });
  const blocks = within(aside).getAllByRole('figure');
  const titles = [
    'cURL · PKCE',
    'cURL · Basic 헤더',
    'cURL · PKCE (JSON)',
    'JavaScript',
    'Python',
    'Java',
    'Kotlin',
    '응답 · 200',
    '응답 · 400',
    '응답 · 401',
  ];
  expect(blocks).toHaveLength(titles.length);
  titles.forEach((title, index) => expect(blocks[index]).toHaveAccessibleName(title));

  const codeOf = (index: number) => blocks[index]?.querySelector('code')?.textContent;
  expect(codeOf(0)).toContain('grant_type=authorization_code');
  expect(codeOf(2)).toContain('-H "Content-Type: application/json"');
  expect(codeOf(2)).toContain('"code_verifier": "dBjftJeZ4CVP-mB92K27uhbUJU1p1r_wW1gFWFOEjXk"');
});
