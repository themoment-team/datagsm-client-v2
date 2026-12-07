import { render, screen, within } from '@testing-library/react';
import { expect, it, vi } from 'vitest';

import { EventPayloadsPage } from './EventPayloadsPage';

vi.mock('next/navigation', () => ({ usePathname: () => '/event/payloads' }));
// Vitest는 .mdx를 컴파일하지 못해 본문을 바꿔 둔다. 본문 모양은 mdx-components.tsx가 정한다.
vi.mock('./EventPayloadsContent.mdx', () => ({ default: () => <p>본문</p> }));

it('이벤트 페이로드 명세 제목과 본문, 이벤트 아래 이동 경로를 그린다', () => {
  render(<EventPayloadsPage />);

  expect(
    screen.getByRole('heading', { level: 1, name: '이벤트 페이로드 명세' }),
  ).toBeInTheDocument();
  expect(screen.getByText('본문')).toBeInTheDocument();
  const breadcrumb = screen.getByRole('navigation', { name: '현재 위치' });
  expect(
    within(breadcrumb)
      .getAllByRole('listitem')
      .map((item) => item.textContent),
  ).toEqual(['문서', '이벤트', '이벤트 페이로드 명세']);
});

it('예시 칸에 페이로드 예 코드 블록을 그린다', () => {
  render(<EventPayloadsPage />);

  const aside = screen.getByRole('region', { name: '예시' });
  const blocks = within(aside).getAllByRole('figure');
  expect(blocks).toHaveLength(1);
  expect(blocks[0]).toHaveAccessibleName('페이로드 예');
  expect(blocks[0]?.querySelector('code')?.textContent).toContain('"event": "student.updated"');
});
