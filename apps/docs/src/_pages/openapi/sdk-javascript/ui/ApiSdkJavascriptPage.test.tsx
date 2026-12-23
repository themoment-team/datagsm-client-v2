import { render, screen, within } from '@testing-library/react';
import { expect, it, vi } from 'vitest';

import { ApiSdkJavascriptPage } from './ApiSdkJavascriptPage';

vi.mock('next/navigation', () => ({ usePathname: () => '/api/sdk/javascript' }));

it('JavaScript / TypeScript SDK 제목과 본문, OpenAPI > SDK 아래 이동 경로를 그린다', () => {
  render(<ApiSdkJavascriptPage />);

  expect(
    screen.getByRole('heading', { level: 1, name: 'JavaScript / TypeScript SDK' }),
  ).toBeInTheDocument();
  expect(screen.getByText('본문')).toBeInTheDocument();
  const breadcrumb = screen.getByRole('navigation', { name: '현재 위치' });
  expect(
    within(breadcrumb)
      .getAllByRole('listitem')
      .map((item) => item.textContent),
  ).toEqual(['문서', 'OpenAPI', 'SDK', 'JavaScript / TypeScript']);
});

it('예시 칸에 설치부터 오류 처리까지 코드 블록을 차례로 그린다', () => {
  render(<ApiSdkJavascriptPage />);

  const aside = screen.getByRole('region', { name: '예시' });
  const blocks = within(aside).getAllByRole('figure');
  expect(
    blocks.map(
      (block) => document.getElementById(block.getAttribute('aria-labelledby') ?? '')?.textContent,
    ),
  ).toEqual([
    '설치',
    '환경 변수 · .env',
    '클라이언트 생성',
    '학생 조회',
    '동아리·프로젝트 조회',
    'NEIS 조회',
    '학생 생성·수정',
    '동아리·프로젝트 쓰기',
    '예외 처리',
  ]);
  expect(blocks[0]?.querySelector('code')?.textContent).toContain(
    'npm install @themoment-team/datagsm-openapi',
  );
  expect(blocks[1]?.querySelector('code')?.textContent).toContain('DATAGSM_API_KEY=<API 키>');
  expect(blocks[4]?.querySelector('code')?.textContent).toContain("status: 'ENDED'");
  expect(blocks[7]?.querySelector('code')?.textContent).toContain('updateProject(project.data.id');
});
