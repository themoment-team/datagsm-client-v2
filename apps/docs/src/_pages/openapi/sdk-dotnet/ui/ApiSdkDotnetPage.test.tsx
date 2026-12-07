import { render, screen, within } from '@testing-library/react';
import { expect, it, vi } from 'vitest';

import { ApiSdkDotnetPage } from './ApiSdkDotnetPage';

vi.mock('next/navigation', () => ({ usePathname: () => '/api/sdk/dotnet' }));
// Vitest는 .mdx를 컴파일하지 못해 본문을 바꿔 둔다. 본문 모양은 mdx-components.tsx가 정한다.
vi.mock('./ApiSdkDotnetContent.mdx', () => ({ default: () => <p>본문</p> }));

it('.NET SDK 제목과 본문, OpenAPI > SDK 아래 이동 경로를 그린다', () => {
  render(<ApiSdkDotnetPage />);

  expect(screen.getByRole('heading', { level: 1, name: '.NET SDK' })).toBeInTheDocument();
  expect(screen.getByText('본문')).toBeInTheDocument();
  const breadcrumb = screen.getByRole('navigation', { name: '현재 위치' });
  expect(
    within(breadcrumb)
      .getAllByRole('listitem')
      .map((item) => item.textContent),
  ).toEqual(['문서', 'OpenAPI', 'SDK', '.NET']);
});

it('예시 칸에 설치부터 오류 처리까지 코드 블록을 차례로 그린다', () => {
  render(<ApiSdkDotnetPage />);

  const aside = screen.getByRole('region', { name: '예시' });
  const blocks = within(aside).getAllByRole('figure');
  expect(
    blocks.map(
      (block) => document.getElementById(block.getAttribute('aria-labelledby') ?? '')?.textContent,
    ),
  ).toEqual([
    '설치',
    '클라이언트 생성',
    '학생·동아리·프로젝트 조회',
    'NEIS 조회',
    '예외 처리',
    'ASP.NET Core 등록',
  ]);
  expect(blocks[0]?.querySelector('code')?.textContent).toContain(
    'dotnet add package Datagsm.OpenApi',
  );
});
