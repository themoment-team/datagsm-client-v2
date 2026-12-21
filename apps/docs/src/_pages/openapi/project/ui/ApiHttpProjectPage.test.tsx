import { render, screen, within } from '@testing-library/react';
import { expect, it, vi } from 'vitest';

import { ApiHttpProjectPage } from './ApiHttpProjectPage';

vi.mock('next/navigation', () => ({ usePathname: () => '/api/http/project' }));

it('프로젝트 데이터 OpenAPI 제목과 본문, OpenAPI > HTTP 아래 이동 경로를 그린다', () => {
  render(<ApiHttpProjectPage />);

  expect(
    screen.getByRole('heading', { level: 1, name: '프로젝트 데이터 OpenAPI' }),
  ).toBeInTheDocument();
  expect(screen.getByText('본문')).toBeInTheDocument();
  const breadcrumb = screen.getByRole('navigation', { name: '현재 위치' });
  expect(
    within(breadcrumb)
      .getAllByRole('listitem')
      .map((item) => item.textContent),
  ).toEqual(['문서', 'OpenAPI', 'HTTP', '프로젝트 데이터']);
});

it('예시 칸에 조회·정렬·카테고리 요청, 응답, 생성·수정·삭제·종료·재개 요청, 언어별 사용 예제 코드 블록을 차례로 그린다', () => {
  render(<ApiHttpProjectPage />);

  const aside = screen.getByRole('region', { name: '예시' });
  const blocks = within(aside).getAllByRole('figure');
  expect(blocks).toHaveLength(13);
  expect(blocks[0]).toHaveAccessibleName('요청 · cURL');
  expect(blocks[1]).toHaveAccessibleName('정렬 요청 · cURL');
  expect(blocks[2]).toHaveAccessibleName('카테고리 필터 요청 · cURL');
  expect(blocks[3]).toHaveAccessibleName('응답 · 200');
  expect(blocks[4]).toHaveAccessibleName('프로젝트 생성 · cURL');
  expect(blocks[5]).toHaveAccessibleName('프로젝트 수정 · cURL');
  expect(blocks[6]).toHaveAccessibleName('프로젝트 삭제 · cURL');
  expect(blocks[7]).toHaveAccessibleName('프로젝트 종료 · cURL');
  expect(blocks[8]).toHaveAccessibleName('프로젝트 재개 · cURL');
  expect(blocks[9]).toHaveAccessibleName('JavaScript');
  expect(blocks[10]).toHaveAccessibleName('Python');
  expect(blocks[11]).toHaveAccessibleName('Java');
  expect(blocks[12]).toHaveAccessibleName('Kotlin');
  expect(blocks[0]?.querySelector('code')?.textContent).toContain(
    'curl -X GET "https://openapi.datagsm.kr/v1/projects?clubId=1&page=0&size=50"',
  );
  expect(blocks[1]?.querySelector('code')?.textContent).toContain('sortBy=NAME&sortDirection=ASC');
  expect(blocks[2]?.querySelector('code')?.textContent).toContain('category=TEAM');
  expect(blocks[3]?.querySelector('code')?.textContent).toContain('"status": "200 OK"');
  expect(blocks[3]?.querySelector('code')?.textContent).toContain(
    '"club": { "id": 1, "name": "더모먼트", "type": "MAJOR_CLUB" }',
  );
  expect(blocks[4]?.querySelector('code')?.textContent).toContain(
    'curl -X POST "https://openapi.datagsm.kr/v1/projects"',
  );
  expect(blocks[5]?.querySelector('code')?.textContent).toContain(
    'curl -X PUT "https://openapi.datagsm.kr/v1/projects/1"',
  );
  expect(blocks[6]?.querySelector('code')?.textContent).toContain(
    'curl -X DELETE "https://openapi.datagsm.kr/v1/projects/1"',
  );
  expect(blocks[7]?.querySelector('code')?.textContent).toContain('"endYear": 2025');
  expect(blocks[8]?.querySelector('code')?.textContent).toContain(
    'curl -X POST "https://openapi.datagsm.kr/v1/projects/1/reactivate"',
  );
  expect(blocks[10]?.querySelector('code')?.textContent).toContain(
    "params={'clubId': club_id, 'page': 0, 'size': 50}",
  );
  expect(blocks[12]?.querySelector('code')?.textContent).toContain(
    'clubId=${clubId}&page=0&size=50',
  );
});
