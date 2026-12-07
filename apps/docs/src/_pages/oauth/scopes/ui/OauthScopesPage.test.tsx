import { render, screen, within } from '@testing-library/react';
import { expect, it, vi } from 'vitest';

import { OauthScopesPage } from './OauthScopesPage';

vi.mock('next/navigation', () => ({ usePathname: () => '/oauth/scopes' }));
// Vitest는 .mdx를 컴파일하지 못해 본문을 바꿔 둔다. 본문 모양은 mdx-components.tsx가 정한다.
vi.mock('./OauthScopesContent.mdx', () => ({ default: () => <p>본문</p> }));

it('권한 범위 제목과 본문, OAuth 아래 이동 경로를 그린다', () => {
  render(<OauthScopesPage />);

  expect(screen.getByRole('heading', { level: 1, name: '권한 범위' })).toBeInTheDocument();
  expect(screen.getByText('본문')).toBeInTheDocument();
  const breadcrumb = screen.getByRole('navigation', { name: '현재 위치' });
  expect(
    within(breadcrumb)
      .getAllByRole('listitem')
      .map((item) => item.textContent),
  ).toEqual(['문서', 'OAuth', '권한 범위']);
});

it('예시 칸에 scope 값, 전환 요청, 거부 콜백과 처리 코드 블록을 차례로 그린다', () => {
  render(<OauthScopesPage />);

  const aside = screen.getByRole('region', { name: '예시' });
  const blocks = within(aside).getAllByRole('figure');
  expect(blocks).toHaveLength(4);
  expect(blocks[0]).toHaveAccessibleName('scope 값');
  expect(blocks[1]).toHaveAccessibleName('JavaScript · self_read 전환');
  expect(blocks[2]).toHaveAccessibleName('콜백 · 동의 거부');
  expect(blocks[3]).toHaveAccessibleName('JavaScript · 거부 처리');
  expect(blocks[0]?.querySelector('code')).toHaveTextContent(
    'openid datagsm:account_read datagsm:student_read',
  );
  expect(blocks[1]?.querySelector('code')?.textContent).toContain(
    "scope: 'datagsm:account_read datagsm:student_read datagsm:club_read'",
  );
  expect(blocks[2]?.querySelector('code')?.textContent).toContain('?error=access_denied');
});
