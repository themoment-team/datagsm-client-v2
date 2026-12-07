import { render, screen, within } from '@testing-library/react';
import { expect, it, vi } from 'vitest';

import { ApiHttpNeisPage } from './ApiHttpNeisPage';

vi.mock('next/navigation', () => ({ usePathname: () => '/api/http/neis' }));
// Vitest는 .mdx를 컴파일하지 못해 본문을 바꿔 둔다. 본문 모양은 mdx-components.tsx가 정한다.
vi.mock('./ApiHttpNeisContent.mdx', () => ({ default: () => <p>본문</p> }));

it('NEIS 데이터 OpenAPI 제목과 본문, OpenAPI > HTTP 아래 이동 경로를 그린다', () => {
  render(<ApiHttpNeisPage />);

  expect(
    screen.getByRole('heading', { level: 1, name: 'NEIS 데이터 OpenAPI' }),
  ).toBeInTheDocument();
  expect(screen.getByText('본문')).toBeInTheDocument();
  const breadcrumb = screen.getByRole('navigation', { name: '현재 위치' });
  expect(
    within(breadcrumb)
      .getAllByRole('listitem')
      .map((item) => item.textContent),
  ).toEqual(['문서', 'OpenAPI', 'HTTP', 'NEIS 데이터']);
});

it('다음 단계 칸에 Figma 순서대로 급식·학사일정·시간표 문서 링크를 그린다', () => {
  render(<ApiHttpNeisPage />);

  const aside = screen.getByRole('region', { name: '다음 단계' });
  expect(
    within(aside)
      .getAllByRole('link')
      .map((link) => [link.textContent, link.getAttribute('href')]),
  ).toEqual([
    ['급식 데이터 API', '/api/http/neis/meals'],
    ['학사일정 데이터 API', '/api/http/neis/schedules'],
    ['시간표 데이터 API', '/api/http/neis/timetables'],
  ]);
});
