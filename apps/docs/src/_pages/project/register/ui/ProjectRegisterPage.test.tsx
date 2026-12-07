import { render, screen, within } from '@testing-library/react';
import { expect, it, vi } from 'vitest';

import { ProjectRegisterPage } from './ProjectRegisterPage';

vi.mock('next/navigation', () => ({ usePathname: () => '/project/register' }));
// Vitest는 .mdx를 컴파일하지 못한다. 본문은 MDX가 정하므로 자리만 채운다.
vi.mock('./ProjectRegisterContent.mdx', () => ({ default: () => <p>본문</p> }));

it('프로젝트 등록 제목과 본문, 프로젝트 아래 이동 경로를 그린다', () => {
  render(<ProjectRegisterPage />);

  expect(screen.getByRole('heading', { level: 1, name: '프로젝트 등록' })).toBeInTheDocument();
  expect(screen.getByText('본문')).toBeInTheDocument();
  const breadcrumb = screen.getByRole('navigation', { name: '현재 위치' });
  expect(
    within(breadcrumb)
      .getAllByRole('listitem')
      .map((item) => item.textContent),
  ).toEqual(['문서', '프로젝트', '프로젝트 등록']);
});

it('관련 문서 칸에 프로젝트 데이터 OpenAPI와 AI 하네스 링크를 Figma 순서대로 그린다', () => {
  render(<ProjectRegisterPage />);

  const aside = screen.getByRole('region', { name: '관련 문서' });
  expect(
    within(aside)
      .getAllByRole('link')
      .map((link) => [link.textContent, link.getAttribute('href')]),
  ).toEqual([
    ['프로젝트 데이터 OpenAPI', '/api/http/project'],
    ['AI 하네스', '/project/ai-harness'],
  ]);
});
