import { render, screen, within } from '@testing-library/react';
import { expect, it, vi } from 'vitest';

import { ApiOverviewPage } from './ApiOverviewPage';

vi.mock('next/navigation', () => ({ usePathname: () => '/api' }));

it('OpenAPI 제목과 본문, OpenAPI > 개요 이동 경로를 그린다', () => {
  render(<ApiOverviewPage />);

  expect(screen.getByRole('heading', { level: 1, name: 'OpenAPI' })).toBeInTheDocument();
  expect(screen.getByText('본문')).toBeInTheDocument();
  const breadcrumb = screen.getByRole('navigation', { name: '현재 위치' });
  expect(
    within(breadcrumb)
      .getAllByRole('listitem')
      .map((item) => item.textContent),
  ).toEqual(['문서', 'OpenAPI', '개요']);
});

it('다음 단계 칸에 API 키 발급, HTTP, SDK, 마이그레이션 문서 링크를 그린다', () => {
  render(<ApiOverviewPage />);

  const aside = screen.getByRole('region', { name: '다음 단계' });
  expect(
    within(aside)
      .getAllByRole('link')
      .map((link) => [link.textContent, link.getAttribute('href')]),
  ).toEqual([
    ['API 키 발급', '/api-key'],
    ['HTTP API 개요', '/api/http'],
    ['OpenAPI SDK', '/api/sdk'],
    ['변경 사항 및 마이그레이션', '/migration'],
  ]);
});
