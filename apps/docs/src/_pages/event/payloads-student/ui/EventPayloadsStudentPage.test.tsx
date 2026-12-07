import { render, screen, within } from '@testing-library/react';
import { expect, it, vi } from 'vitest';

import { EventPayloadsStudentPage } from './EventPayloadsStudentPage';

vi.mock('next/navigation', () => ({ usePathname: () => '/event/payloads/student' }));
// Vitest는 .mdx를 컴파일하지 못해 본문을 바꿔 둔다. 본문 모양은 mdx-components.tsx가 정한다.
vi.mock('./EventPayloadsStudentContent.mdx', () => ({ default: () => <p>본문</p> }));

it('학생 이벤트 페이로드 제목과 본문, 이벤트 페이로드 명세 아래 이동 경로를 그린다', () => {
  render(<EventPayloadsStudentPage />);

  expect(
    screen.getByRole('heading', { level: 1, name: '학생 이벤트 페이로드' }),
  ).toBeInTheDocument();
  expect(screen.getByText('본문')).toBeInTheDocument();
  const breadcrumb = screen.getByRole('navigation', { name: '현재 위치' });
  expect(
    within(breadcrumb)
      .getAllByRole('listitem')
      .map((item) => item.textContent),
  ).toEqual(['문서', '이벤트', '이벤트 페이로드 명세', '학생']);
});

it('예시 칸에 정보 수정, 졸업, 일괄 졸업 페이로드 코드 블록을 그린다', () => {
  render(<EventPayloadsStudentPage />);

  const aside = screen.getByRole('region', { name: '예시' });
  const blocks = within(aside).getAllByRole('figure');
  expect(blocks).toHaveLength(3);
  expect(blocks[0]).toHaveAccessibleName('정보 수정 · 이메일, 기숙사');
  expect(blocks[1]).toHaveAccessibleName('졸업 · role 변화');
  expect(blocks[2]).toHaveAccessibleName('3학년 일괄 졸업 · 일부 필드 생략');
  expect(blocks[1]?.querySelector('code')?.textContent).toContain('"role": "GRADUATE"');
});
