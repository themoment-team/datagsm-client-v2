import { render, screen, within } from '@testing-library/react';
import { expect, it, vi } from 'vitest';

import { MigrationPage } from './MigrationPage';

vi.mock('next/navigation', () => ({ usePathname: () => '/migration' }));
// Vitest는 .mdx를 컴파일하지 못한다. 본문은 MDX가 정하므로 자리만 채운다.
vi.mock('./MigrationContent.mdx', () => ({ default: () => <p>본문</p> }));

it('변경 사항 및 마이그레이션 제목과 본문, 시작하기 아래 이동 경로를 그린다', () => {
  render(<MigrationPage />);

  expect(
    screen.getByRole('heading', { level: 1, name: '변경 사항 및 마이그레이션' }),
  ).toBeInTheDocument();
  expect(screen.getByText('본문')).toBeInTheDocument();
  const breadcrumb = screen.getByRole('navigation', { name: '현재 위치' });
  expect(
    within(breadcrumb)
      .getAllByRole('listitem')
      .map((item) => item.textContent),
  ).toEqual(['문서', '시작하기', '변경 사항 및 마이그레이션']);
});

it('관련 문서 칸에 본문이 가리키는 문서 링크를 그린다', () => {
  render(<MigrationPage />);

  const aside = screen.getByRole('region', { name: '관련 문서' });
  expect(
    within(aside)
      .getAllByRole('link')
      .map((link) => [link.textContent, link.getAttribute('href')]),
  ).toEqual([
    ['권한 범위', '/oauth/scopes'],
    ['OIDC 가이드', '/oauth/oidc'],
    ['인증 흐름 시작', '/oauth/http/authorize'],
    ['OpenAPI SDK', '/api/sdk'],
    ['OAuth SDK', '/oauth/sdk'],
    ['이벤트 개요', '/event'],
  ]);
});
