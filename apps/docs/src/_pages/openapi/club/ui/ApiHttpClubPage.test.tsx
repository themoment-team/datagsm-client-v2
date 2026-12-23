import { render, screen, within } from '@testing-library/react';
import { expect, it, vi } from 'vitest';

import { ApiHttpClubPage } from './ApiHttpClubPage';

vi.mock('next/navigation', () => ({ usePathname: () => '/api/http/club' }));

it('동아리 데이터 OpenAPI 제목과 본문, OpenAPI > HTTP 아래 이동 경로를 그린다', () => {
  render(<ApiHttpClubPage />);

  expect(
    screen.getByRole('heading', { level: 1, name: '동아리 데이터 OpenAPI' }),
  ).toBeInTheDocument();
  expect(screen.getByText('본문')).toBeInTheDocument();
  const breadcrumb = screen.getByRole('navigation', { name: '현재 위치' });
  expect(
    within(breadcrumb)
      .getAllByRole('listitem')
      .map((item) => item.textContent),
  ).toEqual(['문서', 'OpenAPI', 'HTTP', '동아리 데이터']);
});

it('예시 칸에 조회·정렬 요청, 응답, 생성·수정·삭제 요청, 언어별 사용 예제 코드 블록을 차례로 그린다', () => {
  render(<ApiHttpClubPage />);

  const aside = screen.getByRole('region', { name: '예시' });
  const blocks = within(aside).getAllByRole('figure');
  expect(blocks).toHaveLength(11);
  expect(blocks[0]).toHaveAccessibleName('요청 · cURL');
  expect(blocks[1]).toHaveAccessibleName('정렬 요청 · cURL');
  expect(blocks[2]).toHaveAccessibleName('응답 · 200');
  expect(blocks[3]).toHaveAccessibleName('응답 · 200 (부장 없음)');
  expect(blocks[4]).toHaveAccessibleName('동아리 생성 · cURL');
  expect(blocks[5]).toHaveAccessibleName('동아리 수정 · cURL');
  expect(blocks[6]).toHaveAccessibleName('동아리 삭제 · cURL');
  expect(blocks[7]).toHaveAccessibleName('JavaScript');
  expect(blocks[8]).toHaveAccessibleName('Python');
  expect(blocks[9]).toHaveAccessibleName('Java');
  expect(blocks[10]).toHaveAccessibleName('Kotlin');
  expect(blocks[0]?.querySelector('code')?.textContent).toContain(
    'curl -X GET "https://openapi.datagsm.kr/v1/clubs?clubType=MAJOR_CLUB&page=0&size=50"',
  );
  expect(blocks[1]?.querySelector('code')?.textContent).toContain('sortBy=NAME&sortDirection=ASC');
  expect(blocks[2]?.querySelector('code')?.textContent).toContain('"status": "200 OK"');
  expect(blocks[2]?.querySelector('code')?.textContent).toContain('"name": "강태현"');
  expect(blocks[2]?.querySelector('code')?.textContent).toContain('"participants": [');
  expect(blocks[3]?.querySelector('code')?.textContent).toContain('"leader": null');
  expect(blocks[3]?.querySelector('code')?.textContent).toContain('"status": "ABOLISHED"');
  expect(blocks[4]?.querySelector('code')?.textContent).toContain(
    'curl -X POST "https://openapi.datagsm.kr/v1/clubs"',
  );
  expect(blocks[5]?.querySelector('code')?.textContent).toContain(
    'curl -X PUT "https://openapi.datagsm.kr/v1/clubs/1"',
  );
  expect(blocks[6]?.querySelector('code')?.textContent).toContain(
    'curl -X DELETE "https://openapi.datagsm.kr/v1/clubs/1"',
  );
  expect(blocks[7]?.querySelector('code')?.textContent).toContain(
    "axios.get('https://openapi.datagsm.kr/v1/clubs'",
  );
  expect(blocks[10]?.querySelector('code')?.textContent).toContain(
    'clubType=${clubType}&page=0&size=50',
  );
});
