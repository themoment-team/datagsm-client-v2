import { render, screen, within } from '@testing-library/react';
import { expect, it, vi } from 'vitest';

import { OauthHttpUserinfoPage } from './OauthHttpUserinfoPage';

vi.mock('next/navigation', () => ({ usePathname: () => '/oauth/http/userinfo' }));
// Vitest는 .mdx를 컴파일하지 못해 본문을 바꿔 둔다. 본문 모양은 mdx-components.tsx가 정한다.
vi.mock('./OauthHttpUserinfoContent.mdx', () => ({ default: () => <p>본문</p> }));

it('사용자 데이터 조회 제목과 본문, OAuth > HTTP 아래 이동 경로를 그린다', () => {
  render(<OauthHttpUserinfoPage />);

  expect(screen.getByRole('heading', { level: 1, name: '사용자 데이터 조회' })).toBeInTheDocument();
  expect(screen.getByText('본문')).toBeInTheDocument();
  const breadcrumb = screen.getByRole('navigation', { name: '현재 위치' });
  expect(
    within(breadcrumb)
      .getAllByRole('listitem')
      .map((item) => item.textContent),
  ).toEqual(['문서', 'OAuth', 'HTTP', '사용자 데이터 조회']);
});

it('예시 칸에 요청과 응답 코드 블록을 그린다', () => {
  render(<OauthHttpUserinfoPage />);

  const aside = screen.getByRole('region', { name: '예시' });
  const blocks = within(aside).getAllByRole('figure');
  expect(blocks).toHaveLength(9);
  expect(blocks[0]).toHaveAccessibleName('cURL');
  expect(blocks[0]?.querySelector('code')?.textContent).toContain(
    'https://oauth.resource.datagsm.kr/userinfo',
  );
  expect(blocks.at(-1)).toHaveAccessibleName('401 처리 · JavaScript');
});
