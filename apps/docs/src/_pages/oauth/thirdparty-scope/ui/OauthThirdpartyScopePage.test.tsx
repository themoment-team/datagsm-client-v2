import { render, screen, within } from '@testing-library/react';
import { expect, it, vi } from 'vitest';

import { OauthThirdpartyScopePage } from './OauthThirdpartyScopePage';

vi.mock('next/navigation', () => ({ usePathname: () => '/oauth/thirdparty-scope' }));
// Vitest는 .mdx를 컴파일하지 못해 본문을 바꿔 둔다. 본문 모양은 mdx-components.tsx가 정한다.
vi.mock('./OauthThirdpartyScopeContent.mdx', () => ({ default: () => <p>본문</p> }));

it('서드파티 권한 범위 제목과 본문, OAuth 아래 이동 경로를 그린다', () => {
  render(<OauthThirdpartyScopePage />);

  expect(screen.getByRole('heading', { level: 1, name: '서드파티 권한 범위' })).toBeInTheDocument();
  expect(screen.getByText('본문')).toBeInTheDocument();
  const breadcrumb = screen.getByRole('navigation', { name: '현재 위치' });
  expect(
    within(breadcrumb)
      .getAllByRole('listitem')
      .map((item) => item.textContent),
  ).toEqual(['문서', 'OAuth', '서드파티 권한 범위']);
});

it('예시 칸에 권한 범위 여러 개를 담은 인가 요청과 토큰 페이로드, 검증 코드 블록을 그린다', () => {
  render(<OauthThirdpartyScopePage />);

  const aside = screen.getByRole('region', { name: '예시' });
  const blocks = within(aside).getAllByRole('figure');
  expect(blocks).toHaveLength(3);
  expect(blocks[0]).toHaveAccessibleName('인가 요청 · 권한 범위 여러 개');
  expect(blocks[1]).toHaveAccessibleName('Access Token 페이로드');
  expect(blocks[2]).toHaveAccessibleName('JavaScript · 서명과 권한 범위 확인');
  expect(blocks[0]?.querySelector('code')?.textContent).toContain(
    '&scope=datagsm:account_read 7a1e5c3b-2f4d-4c1a-9b8e-3d5f6a7b8c9d:meal-alert',
  );
  expect(blocks[1]?.querySelector('code')?.textContent).toContain('"scopes": [');
});
