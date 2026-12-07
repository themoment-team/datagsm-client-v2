import { render, screen, within } from '@testing-library/react';
import { expect, it, vi } from 'vitest';

import { ApiHttpProjectPage } from './ApiHttpProjectPage';

vi.mock('next/navigation', () => ({ usePathname: () => '/api/http/project' }));
// Vitest는 .mdx를 컴파일하지 못해 본문을 바꿔 둔다. 본문 모양은 mdx-components.tsx가 정한다.
vi.mock('./ApiHttpProjectContent.mdx', () => ({ default: () => <p>본문</p> }));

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

it('예시 칸에 조회 요청·응답과 생성·종료 요청 코드 블록을 차례로 그린다', () => {
  render(<ApiHttpProjectPage />);

  const aside = screen.getByRole('region', { name: '예시' });
  const blocks = within(aside).getAllByRole('figure');
  expect(blocks).toHaveLength(4);
  expect(blocks[0]).toHaveAccessibleName('요청 · cURL');
  expect(blocks[1]).toHaveAccessibleName('응답 · 200');
  expect(blocks[2]).toHaveAccessibleName('프로젝트 생성 · cURL');
  expect(blocks[3]).toHaveAccessibleName('프로젝트 종료 · cURL');
  expect(blocks[0]?.querySelector('code')?.textContent).toContain(
    'curl -X GET "https://openapi.datagsm.kr/v1/projects?clubId=1&page=0&size=50"',
  );
  expect(blocks[1]?.querySelector('code')?.textContent).toContain('"status": "200 OK"');
  expect(blocks[1]?.querySelector('code')?.textContent).toContain(
    '"club": { "id": 1, "name": "더모먼트", "type": "MAJOR_CLUB" }',
  );
  expect(blocks[2]?.querySelector('code')?.textContent).toContain(
    'curl -X POST "https://openapi.datagsm.kr/v1/projects"',
  );
  expect(blocks[3]?.querySelector('code')?.textContent).toContain('"endYear": 2025');
});
