import { render, screen, within } from '@testing-library/react';
import { expect, it, vi } from 'vitest';

import { ApiHttpStudentPage } from './ApiHttpStudentPage';

vi.mock('next/navigation', () => ({ usePathname: () => '/api/http/student' }));

it('학생 데이터 OpenAPI 제목과 본문, OpenAPI > HTTP 아래 이동 경로를 그린다', () => {
  render(<ApiHttpStudentPage />);

  expect(
    screen.getByRole('heading', { level: 1, name: '학생 데이터 OpenAPI' }),
  ).toBeInTheDocument();
  expect(screen.getByText('본문')).toBeInTheDocument();
  const breadcrumb = screen.getByRole('navigation', { name: '현재 위치' });
  expect(
    within(breadcrumb)
      .getAllByRole('listitem')
      .map((item) => item.textContent),
  ).toEqual(['문서', 'OpenAPI', 'HTTP', '학생 데이터']);
});

it('예시 칸에 조회·정렬 요청, 응답, 생성·수정 요청, 언어별 사용 예제 코드 블록을 차례로 그린다', () => {
  render(<ApiHttpStudentPage />);

  const aside = screen.getByRole('region', { name: '예시' });
  const blocks = within(aside).getAllByRole('figure');
  expect(blocks).toHaveLength(9);
  expect(blocks[0]).toHaveAccessibleName('요청 · cURL');
  expect(blocks[1]).toHaveAccessibleName('정렬 요청 · cURL');
  expect(blocks[2]).toHaveAccessibleName('응답 · 200');
  expect(blocks[3]).toHaveAccessibleName('학생 생성 · cURL');
  expect(blocks[4]).toHaveAccessibleName('학생 수정 · cURL');
  expect(blocks[5]).toHaveAccessibleName('JavaScript');
  expect(blocks[6]).toHaveAccessibleName('Python');
  expect(blocks[7]).toHaveAccessibleName('Java');
  expect(blocks[8]).toHaveAccessibleName('Kotlin');
  expect(blocks[0]?.querySelector('code')?.textContent).toContain(
    'curl -X GET "https://openapi.datagsm.kr/v1/students?grade=2"',
  );
  expect(blocks[1]?.querySelector('code')?.textContent).toContain(
    'sortBy=STUDENT_NUMBER&sortDirection=ASC',
  );
  expect(blocks[1]?.querySelector('code')?.textContent).toContain('sortBy=NAME&sortDirection=DESC');
  expect(blocks[2]?.querySelector('code')?.textContent).toContain('"status": "200 OK"');
  expect(blocks[2]?.querySelector('code')?.textContent).toContain('"major": "SW_DEVELOPMENT"');
  expect(blocks[3]?.querySelector('code')?.textContent).toContain(
    'curl -X POST "https://openapi.datagsm.kr/v1/students"',
  );
  expect(blocks[4]?.querySelector('code')?.textContent).toContain(
    'curl -X PUT "https://openapi.datagsm.kr/v1/students/1"',
  );
  expect(blocks[5]?.querySelector('code')?.textContent).toContain("'X-API-KEY': '<API 키>'");
  expect(blocks[6]?.querySelector('code')?.textContent).toContain("params={'grade': grade}");
  expect(blocks[7]?.querySelector('code')?.textContent).toContain(
    '"https://openapi.datagsm.kr/v1/students?grade=" + grade',
  );
  expect(blocks[8]?.querySelector('code')?.textContent).toContain(
    '"https://openapi.datagsm.kr/v1/students?grade=${grade}"',
  );
});
