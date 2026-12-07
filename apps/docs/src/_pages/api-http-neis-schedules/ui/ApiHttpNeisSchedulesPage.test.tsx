import { render, screen, within } from '@testing-library/react';
import { expect, it, vi } from 'vitest';

import { ApiHttpNeisSchedulesPage } from './ApiHttpNeisSchedulesPage';

vi.mock('next/navigation', () => ({ usePathname: () => '/api/http/neis/schedules' }));
// Vitest는 .mdx를 컴파일하지 못해 본문을 바꿔 둔다. 본문 모양은 mdx-components.tsx가 정한다.
vi.mock('./ApiHttpNeisSchedulesContent.mdx', () => ({ default: () => <p>본문</p> }));

it('학사일정 데이터 API 제목과 본문, OpenAPI > HTTP > NEIS 데이터 아래 이동 경로를 그린다', () => {
  render(<ApiHttpNeisSchedulesPage />);

  expect(
    screen.getByRole('heading', { level: 1, name: '학사일정 데이터 API' }),
  ).toBeInTheDocument();
  expect(screen.getByText('본문')).toBeInTheDocument();
  const breadcrumb = screen.getByRole('navigation', { name: '현재 위치' });
  expect(
    within(breadcrumb)
      .getAllByRole('listitem')
      .map((item) => item.textContent),
  ).toEqual(['문서', 'OpenAPI', 'HTTP', 'NEIS 데이터', '학사일정']);
});

it('예시 칸에 요청과 응답 코드 블록을 차례로 그린다', () => {
  render(<ApiHttpNeisSchedulesPage />);

  const aside = screen.getByRole('region', { name: '예시' });
  const blocks = within(aside).getAllByRole('figure');
  expect(blocks).toHaveLength(2);
  expect(blocks[0]).toHaveAccessibleName('요청 · cURL');
  expect(blocks[1]).toHaveAccessibleName('응답 · 200');
  expect(blocks[0]?.querySelector('code')?.textContent).toContain(
    'curl -X GET "https://openapi.datagsm.kr/v1/neis/schedules?date=2025-12-15"',
  );
  expect(blocks[1]?.querySelector('code')?.textContent).toContain('"eventName": "2학기 기말고사"');
});
