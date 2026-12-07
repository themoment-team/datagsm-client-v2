import { render, screen, within } from '@testing-library/react';
import { expect, it, vi } from 'vitest';

import { HomePage } from './HomePage';

vi.mock('next/navigation', () => ({ usePathname: () => '/' }));
// Vitest는 .mdx를 컴파일하지 못해 본문을 바꿔 끼운다.
vi.mock('./HomeContent.mdx', () => ({ default: () => <p>본문</p> }));

it('HomePage가 문서 목록과 개요 제목, 본문을 렌더한다', () => {
  render(<HomePage />);

  expect(screen.getByRole('heading', { level: 1, name: '개요' })).toBeInTheDocument();
  expect(screen.getByRole('navigation', { name: '문서 목록' })).toBeInTheDocument();
  expect(screen.getByText('본문')).toBeInTheDocument();
});

it('HomePage가 바로 가기 칸에 문서 링크를 렌더한다', () => {
  render(<HomePage />);

  const aside = screen.getByRole('region', { name: '바로 가기' });
  const links = within(aside).getAllByRole('link');

  expect(links.map((link) => [link.textContent, link.getAttribute('href')])).toEqual([
    ['API 키 발급', '/api-key'],
    ['HTTP API 개요', '/api/http'],
    ['학생 데이터 OpenAPI', '/api/http/student'],
    ['PKCE 가이드', '/oauth/pkce'],
  ]);
});
