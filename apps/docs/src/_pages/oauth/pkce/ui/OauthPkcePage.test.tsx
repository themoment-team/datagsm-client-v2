import { render, screen, within } from '@testing-library/react';
import { expect, it, vi } from 'vitest';

import { OauthPkcePage } from './OauthPkcePage';

vi.mock('next/navigation', () => ({ usePathname: () => '/oauth/pkce' }));
// Vitest는 .mdx를 컴파일하지 못해 본문을 바꿔 둔다. 본문 모양은 mdx-components.tsx가 정한다.
vi.mock('./OauthPkceContent.mdx', () => ({ default: () => <p>본문</p> }));

it('PKCE 가이드 제목과 본문을 그린다', () => {
  render(<OauthPkcePage />);

  expect(screen.getByRole('heading', { level: 1, name: 'PKCE 가이드' })).toBeInTheDocument();
  expect(screen.getByText('본문')).toBeInTheDocument();
});

it('예시 칸에 인가 요청과 토큰 교환 코드 블록을 차례로 그린다', () => {
  render(<OauthPkcePage />);

  const aside = screen.getByRole('region', { name: '예시' });
  const blocks = within(aside).getAllByRole('figure');
  expect(blocks).toHaveLength(2);
  expect(blocks[0]).toHaveAccessibleName('인가 요청');
  expect(blocks[1]).toHaveAccessibleName('토큰 교환');
  expect(blocks[0]?.querySelector('code')).toHaveTextContent(
    'GET /v1/oauth/authorize?client_id=your-client-id',
  );
  expect(blocks[1]?.querySelector('code')?.textContent).toContain('"client_id": "your-client-id"');
  expect(blocks[1]?.querySelector('code')?.textContent).toContain(
    '"code_verifier": "<보관한 code_verifier>"',
  );
});
