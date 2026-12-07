import { render, screen, within } from '@testing-library/react';
import { expect, it, vi } from 'vitest';

import { ApiHttpNeisTimetablesPage } from './ApiHttpNeisTimetablesPage';

vi.mock('next/navigation', () => ({ usePathname: () => '/api/http/neis/timetables' }));
// Vitest는 .mdx를 컴파일하지 못해 본문을 바꿔 둔다. 본문 모양은 mdx-components.tsx가 정한다.
vi.mock('./ApiHttpNeisTimetablesContent.mdx', () => ({ default: () => <p>본문</p> }));

it('시간표 데이터 API 제목과 본문, OpenAPI > HTTP > NEIS 데이터 아래 이동 경로를 그린다', () => {
  render(<ApiHttpNeisTimetablesPage />);

  expect(screen.getByRole('heading', { level: 1, name: '시간표 데이터 API' })).toBeInTheDocument();
  expect(screen.getByText('본문')).toBeInTheDocument();
  const breadcrumb = screen.getByRole('navigation', { name: '현재 위치' });
  expect(
    within(breadcrumb)
      .getAllByRole('listitem')
      .map((item) => item.textContent),
  ).toEqual(['문서', 'OpenAPI', 'HTTP', 'NEIS 데이터', '시간표']);
});

it('예시 칸에 요청과 응답 코드 블록을 차례로 그린다', () => {
  render(<ApiHttpNeisTimetablesPage />);

  const aside = screen.getByRole('region', { name: '예시' });
  const blocks = within(aside).getAllByRole('figure');
  expect(blocks).toHaveLength(3);
  expect(blocks[0]).toHaveAccessibleName('요청 · cURL');
  expect(blocks[1]).toHaveAccessibleName('응답 · 200');
  expect(blocks[2]).toHaveAccessibleName('기간 조회 · cURL');
  expect(blocks[0]?.querySelector('code')?.textContent).toContain(
    'curl -X GET "https://openapi.datagsm.kr/v1/neis/timetables?grade=2&classNum=3&date=2025-12-15"',
  );
  expect(blocks[1]?.querySelector('code')?.textContent).toContain('"status": "200 OK"');
  expect(blocks[1]?.querySelector('code')?.textContent).toContain('"subject": "자료구조"');
  expect(blocks[2]?.querySelector('code')?.textContent).toContain(
    'fromDate=2025-12-01&toDate=2025-12-31',
  );
});
