import { render, screen, within } from '@testing-library/react';
import { expect, it, vi } from 'vitest';

import { OauthHttpTokenRevokePage } from './OauthHttpTokenRevokePage';

vi.mock('next/navigation', () => ({ usePathname: () => '/oauth/http/token-revoke' }));

it('토큰 폐기 제목과 본문, OAuth > HTTP 아래 이동 경로를 그린다', () => {
  render(<OauthHttpTokenRevokePage />);

  expect(screen.getByRole('heading', { level: 1, name: '토큰 폐기' })).toBeInTheDocument();
  expect(screen.getByText('본문')).toBeInTheDocument();
  const breadcrumb = screen.getByRole('navigation', { name: '현재 위치' });
  expect(
    within(breadcrumb)
      .getAllByRole('listitem')
      .map((item) => item.textContent),
  ).toEqual(['문서', 'OAuth', 'HTTP', '토큰 폐기']);
});

it('예시 칸에 요청과 응답 코드 블록을 그린다', () => {
  render(<OauthHttpTokenRevokePage />);

  const aside = screen.getByRole('region', { name: '예시' });
  const blocks = within(aside).getAllByRole('figure');
  expect(blocks).toHaveLength(7);
  expect(blocks[0]).toHaveAccessibleName('cURL');
  expect(blocks[0]?.querySelector('code')?.textContent).toContain('/v1/oauth/revoke');
  expect(blocks.at(-1)).toHaveAccessibleName('응답 · 401');
});
