import { render, screen, within } from '@testing-library/react';
import { expect, it, vi } from 'vitest';

import { EventPayloadsClubPage } from './EventPayloadsClubPage';

vi.mock('next/navigation', () => ({ usePathname: () => '/event/payloads/club' }));
// Vitest는 .mdx를 컴파일하지 못해 본문을 바꿔 둔다. 본문 모양은 mdx-components.tsx가 정한다.
vi.mock('./EventPayloadsClubContent.mdx', () => ({ default: () => <p>본문</p> }));

it('동아리 이벤트 페이로드 제목과 본문, 이벤트 페이로드 명세 아래 이동 경로를 그린다', () => {
  render(<EventPayloadsClubPage />);

  expect(
    screen.getByRole('heading', { level: 1, name: '동아리 이벤트 페이로드' }),
  ).toBeInTheDocument();
  expect(screen.getByText('본문')).toBeInTheDocument();
  const breadcrumb = screen.getByRole('navigation', { name: '현재 위치' });
  expect(
    within(breadcrumb)
      .getAllByRole('listitem')
      .map((item) => item.textContent),
  ).toEqual(['문서', '이벤트', '이벤트 페이로드 명세', '동아리']);
});

it('예시 칸에 수정과 삭제 페이로드 코드 블록을 그린다', () => {
  render(<EventPayloadsClubPage />);

  const aside = screen.getByRole('region', { name: '예시' });
  const blocks = within(aside).getAllByRole('figure');
  expect(blocks).toHaveLength(2);
  expect(blocks[0]).toHaveAccessibleName('수정 · 동아리장, 부원 변경');
  expect(blocks[1]).toHaveAccessibleName('삭제 · new가 빈 객체');
  expect(blocks[1]?.querySelector('code')?.textContent).toContain('{ "index": 0, "object": {} }');
});
