import { render, screen, within } from '@testing-library/react';
import { expect, it, vi } from 'vitest';

import { OauthHttpPage } from './OauthHttpPage';

vi.mock('next/navigation', () => ({ usePathname: () => '/oauth/http' }));
// Vitest는 .mdx를 컴파일하지 못해 본문을 바꿔 둔다. 본문 모양은 mdx-components.tsx가 정한다.
vi.mock('./OauthHttpContent.mdx', () => ({ default: () => <p>본문</p> }));

it('OAuth HTTP API 제목과 본문을 그린다', () => {
  render(<OauthHttpPage />);

  expect(screen.getByRole('heading', { level: 1, name: 'OAuth HTTP API' })).toBeInTheDocument();
  expect(screen.getByText('본문')).toBeInTheDocument();
});

it('예시 칸에 토큰 교환과 토큰 응답 코드 블록을 차례로 그린다', () => {
  render(<OauthHttpPage />);

  const aside = screen.getByRole('region', { name: '예시' });
  const blocks = within(aside).getAllByRole('figure');
  expect(blocks).toHaveLength(2);
  expect(blocks[0]).toHaveAccessibleName('토큰 교환');
  expect(blocks[1]).toHaveAccessibleName('토큰 응답 · 200');
  expect(blocks[0]?.querySelector('code')?.textContent).toContain(
    '"grant_type": "authorization_code"',
  );
  expect(blocks[1]?.querySelector('code')?.textContent).toContain('"expires_in": 3600');
});
