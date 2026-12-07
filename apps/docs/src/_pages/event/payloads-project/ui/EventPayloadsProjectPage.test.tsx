import { render, screen, within } from '@testing-library/react';
import { expect, it, vi } from 'vitest';

import { EventPayloadsProjectPage } from './EventPayloadsProjectPage';

vi.mock('next/navigation', () => ({ usePathname: () => '/event/payloads/project' }));
// Vitest는 .mdx를 컴파일하지 못해 본문을 바꿔 둔다. 본문 모양은 mdx-components.tsx가 정한다.
vi.mock('./EventPayloadsProjectContent.mdx', () => ({ default: () => <p>본문</p> }));

it('프로젝트 이벤트 페이로드 제목과 본문, 이벤트 페이로드 명세 아래 이동 경로를 그린다', () => {
  render(<EventPayloadsProjectPage />);

  expect(
    screen.getByRole('heading', { level: 1, name: '프로젝트 이벤트 페이로드' }),
  ).toBeInTheDocument();
  expect(screen.getByText('본문')).toBeInTheDocument();
  const breadcrumb = screen.getByRole('navigation', { name: '현재 위치' });
  expect(
    within(breadcrumb)
      .getAllByRole('listitem')
      .map((item) => item.textContent),
  ).toEqual(['문서', '이벤트', '이벤트 페이로드 명세', '프로젝트']);
});

it('예시 칸에 생성과 종료 페이로드 코드 블록을 그린다', () => {
  render(<EventPayloadsProjectPage />);

  const aside = screen.getByRole('region', { name: '예시' });
  const blocks = within(aside).getAllByRole('figure');
  expect(blocks).toHaveLength(2);
  expect(blocks[0]).toHaveAccessibleName('생성 · old가 빈 객체');
  expect(blocks[1]).toHaveAccessibleName('수정 · 프로젝트 종료');
  expect(blocks[1]?.querySelector('code')?.textContent).toContain('"status": "ENDED"');
});
