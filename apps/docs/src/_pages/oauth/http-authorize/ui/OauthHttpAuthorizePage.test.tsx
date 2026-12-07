import { render, screen, within } from '@testing-library/react';
import { expect, it, vi } from 'vitest';

import { OauthHttpAuthorizePage } from './OauthHttpAuthorizePage';

vi.mock('next/navigation', () => ({ usePathname: () => '/oauth/http/authorize' }));
// Vitest는 .mdx를 컴파일하지 못해 본문을 바꿔 둔다. 본문 모양은 mdx-components.tsx가 정한다.
vi.mock('./OauthHttpAuthorizeContent.mdx', () => ({ default: () => <p>본문</p> }));

it('인증 흐름 시작 제목과 본문, OAuth > HTTP 아래 이동 경로를 그린다', () => {
  render(<OauthHttpAuthorizePage />);

  expect(screen.getByRole('heading', { level: 1, name: '인증 흐름 시작' })).toBeInTheDocument();
  expect(screen.getByText('본문')).toBeInTheDocument();
  const breadcrumb = screen.getByRole('navigation', { name: '현재 위치' });
  expect(
    within(breadcrumb)
      .getAllByRole('listitem')
      .map((item) => item.textContent),
  ).toEqual(['문서', 'OAuth', 'HTTP', '인증 흐름 시작']);
});

it('예시 칸에 요청과 응답 코드 블록을 그린다', () => {
  render(<OauthHttpAuthorizePage />);

  const aside = screen.getByRole('region', { name: '예시' });
  const blocks = within(aside).getAllByRole('figure');
  expect(blocks).toHaveLength(4);
  expect(blocks[0]).toHaveAccessibleName('요청 URL');
  expect(blocks[0]?.querySelector('code')?.textContent).toContain(
    'GET https://oauth.authorization.datagsm.kr/v1/oauth/authorize',
  );
  expect(blocks.at(-1)).toHaveAccessibleName('콜백 처리 · JavaScript');
});
