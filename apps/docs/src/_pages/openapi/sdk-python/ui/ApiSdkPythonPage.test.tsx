import { render, screen, within } from '@testing-library/react';
import { expect, it, vi } from 'vitest';

import { ApiSdkPythonPage } from './ApiSdkPythonPage';

vi.mock('next/navigation', () => ({ usePathname: () => '/api/sdk/python' }));

it('Python SDK 제목과 본문, OpenAPI > SDK 아래 이동 경로를 그린다', () => {
  render(<ApiSdkPythonPage />);

  expect(screen.getByRole('heading', { level: 1, name: 'Python SDK' })).toBeInTheDocument();
  expect(screen.getByText('본문')).toBeInTheDocument();
  const breadcrumb = screen.getByRole('navigation', { name: '현재 위치' });
  expect(
    within(breadcrumb)
      .getAllByRole('listitem')
      .map((item) => item.textContent),
  ).toEqual(['문서', 'OpenAPI', 'SDK', 'Python']);
});

it('예시 칸에 설치부터 오류 처리까지 코드 블록을 차례로 그린다', () => {
  render(<ApiSdkPythonPage />);

  const aside = screen.getByRole('region', { name: '예시' });
  const blocks = within(aside).getAllByRole('figure');
  expect(
    blocks.map(
      (block) => document.getElementById(block.getAttribute('aria-labelledby') ?? '')?.textContent,
    ),
  ).toEqual([
    '설치',
    '환경 변수 · bash / PowerShell',
    '클라이언트 생성',
    '학생 조회',
    '동아리·프로젝트 조회',
    'NEIS 조회',
    '쓰기 API',
    '예외 처리',
    'FastAPI',
    'Flask',
    'Django',
  ]);
  expect(blocks[0]?.querySelector('code')?.textContent).toContain(
    'pip install datagsm-openapi-sdk',
  );
  expect(blocks[1]?.querySelector('code')?.textContent).toContain('$env:DATAGSM_API_KEY');
  expect(blocks[6]?.querySelector('code')?.textContent).toContain(
    'client.projects.update_project(',
  );
  expect(blocks[9]?.querySelector('code')?.textContent).toContain(
    'atexit.register(datagsm_client.close)',
  );
  expect(blocks[10]?.querySelector('code')?.textContent).toContain(
    'from django.http import JsonResponse',
  );
});
