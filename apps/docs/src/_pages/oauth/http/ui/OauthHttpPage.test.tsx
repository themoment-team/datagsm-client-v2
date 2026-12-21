import { render, screen, within } from '@testing-library/react';
import { expect, it, vi } from 'vitest';

import { OauthHttpPage } from './OauthHttpPage';

vi.mock('next/navigation', () => ({ usePathname: () => '/oauth/http' }));

it('OAuth HTTP API 제목과 본문을 그린다', () => {
  render(<OauthHttpPage />);

  expect(screen.getByRole('heading', { level: 1, name: 'OAuth HTTP API' })).toBeInTheDocument();
  expect(screen.getByText('본문')).toBeInTheDocument();
});

it('예시 칸에 인가 URL, 토큰 교환, 토큰 응답, 사용자 데이터 조회 코드 블록을 차례로 그린다', () => {
  render(<OauthHttpPage />);

  const aside = screen.getByRole('region', { name: '예시' });
  const blocks = within(aside).getAllByRole('figure');
  expect(blocks).toHaveLength(5);
  expect(blocks[0]).toHaveAccessibleName('인가 URL');
  expect(blocks[1]).toHaveAccessibleName('토큰 교환');
  expect(blocks[2]).toHaveAccessibleName('토큰 교환 · Basic 인증 (-u)');
  expect(blocks[3]).toHaveAccessibleName('토큰 응답 · 200');
  expect(blocks[4]).toHaveAccessibleName('사용자 데이터 조회 · cURL');
  expect(blocks[0]?.querySelector('code')?.textContent).toContain(
    'GET https://oauth.authorization.datagsm.kr/v1/oauth/authorize',
  );
  expect(blocks[1]?.querySelector('code')?.textContent).toContain(
    '"grant_type": "authorization_code"',
  );
  expect(blocks[2]?.querySelector('code')?.textContent).toContain(
    '-u "your-client-id:your-client-secret"',
  );
  expect(blocks[3]?.querySelector('code')?.textContent).toContain('"expires_in": 3600');
  // /userinfo는 인가 서버가 아니라 사용자 정보 서버에 있다.
  expect(blocks[4]?.querySelector('code')?.textContent).toContain(
    'https://oauth.resource.datagsm.kr/userinfo',
  );
});
