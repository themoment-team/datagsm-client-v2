import { render, screen, within } from '@testing-library/react';
import { expect, it, vi } from 'vitest';

import { ApiKeyPage } from './ApiKeyPage';

vi.mock('next/navigation', () => ({ usePathname: () => '/api-key' }));
// Vitest는 .mdx를 컴파일하지 못한다. 본문은 MDX가 정하므로 자리만 채운다.
vi.mock('./ApiKeyContent.mdx', () => ({ default: () => <p>본문</p> }));

it('API 키 발급 제목과 본문, 시작하기 아래 이동 경로를 그린다', () => {
  render(<ApiKeyPage />);

  expect(screen.getByRole('heading', { level: 1, name: 'API 키 발급' })).toBeInTheDocument();
  expect(screen.getByText('본문')).toBeInTheDocument();
  const breadcrumb = screen.getByRole('navigation', { name: '현재 위치' });
  expect(
    within(breadcrumb)
      .getAllByRole('listitem')
      .map((item) => item.textContent),
  ).toEqual(['문서', '시작하기', 'API 키 발급']);
});

it('관련 문서 칸에 API 키를 쓰는 OpenAPI 문서 링크를 그린다', () => {
  render(<ApiKeyPage />);

  const aside = screen.getByRole('region', { name: '관련 문서' });
  expect(
    within(aside)
      .getAllByRole('link')
      .map((link) => [link.textContent, link.getAttribute('href')]),
  ).toEqual([
    ['OpenAPI 개요', '/api'],
    ['HTTP API 개요', '/api/http'],
    ['OpenAPI SDK', '/api/sdk'],
  ]);
});
