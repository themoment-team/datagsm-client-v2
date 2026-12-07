import { fireEvent, render, screen, within } from '@testing-library/react';
import { beforeEach, expect, it, vi } from 'vitest';

import { DocsSidebar } from './DocsSidebar';

const pathname = vi.hoisted(() => ({ value: '/' }));

vi.mock('next/navigation', () => ({ usePathname: () => pathname.value }));

const nav = () => screen.getByRole('navigation', { name: '문서 목록' });

beforeEach(() => {
  pathname.value = '/';
});

it('제목·문서 검색과 함께 지금 페이지를 담은 묶음만 펼쳐 그린다', () => {
  render(<DocsSidebar />);

  expect(screen.getByRole('region', { name: '문서' })).toBeInTheDocument();
  expect(screen.getByRole('searchbox', { name: '문서 검색' })).toBeInTheDocument();
  expect(screen.getByRole('button', { name: '시작하기' })).toHaveAttribute('aria-expanded', 'true');
  expect(screen.getByRole('button', { name: 'OpenAPI' })).toHaveAttribute('aria-expanded', 'false');
  expect(screen.getByRole('button', { name: '프로젝트' })).toHaveAttribute(
    'aria-expanded',
    'false',
  );
  expect(screen.getByRole('link', { name: 'API 키 발급' })).toHaveAttribute('href', '/api-key');
  expect(within(nav()).getByRole('link', { name: '개요' })).toHaveAttribute('aria-current', 'page');
});

it('깊은 페이지에 있으면 바깥 묶음부터 모두 펼친다', () => {
  pathname.value = '/api/http/neis/meals';
  render(<DocsSidebar />);

  expect(screen.getByRole('button', { name: 'NEIS 데이터 OpenAPI' })).toHaveAttribute(
    'aria-expanded',
    'true',
  );
  expect(screen.getByRole('link', { name: '급식 데이터 API' })).toHaveAttribute(
    'aria-current',
    'page',
  );
});

it('묶음을 누르면 접고 펼친다', () => {
  render(<DocsSidebar />);
  const oauth = screen.getByRole('button', { name: 'OAuth' });

  fireEvent.click(oauth);
  expect(oauth).toHaveAttribute('aria-expanded', 'true');
  expect(screen.getByRole('link', { name: 'PKCE 가이드' })).toHaveAttribute('href', '/oauth/pkce');

  fireEvent.click(oauth);
  expect(oauth).toHaveAttribute('aria-expanded', 'false');
  expect(screen.queryByRole('link', { name: 'PKCE 가이드' })).not.toBeInTheDocument();
});

it('검색하면 맞는 줄만 펼쳐 보여 주고 없으면 안내 문구를 보여 준다', () => {
  render(<DocsSidebar />);
  const search = screen.getByRole('searchbox', { name: '문서 검색' });

  fireEvent.change(search, { target: { value: '급식' } });
  expect(
    within(nav())
      .getAllByRole('link')
      .map((link) => link.textContent),
  ).toEqual(['급식 데이터 API']);

  fireEvent.change(search, { target: { value: '없는 문서' } });
  expect(within(nav()).queryAllByRole('link')).toHaveLength(0);
  expect(screen.getByText('검색 결과가 없습니다')).toBeInTheDocument();
});

it('페이지를 옮기면 새 페이지의 묶음을 펼친다', () => {
  const { rerender } = render(<DocsSidebar />);

  pathname.value = '/event/signature';
  rerender(<DocsSidebar />);

  expect(screen.getByRole('button', { name: '이벤트' })).toHaveAttribute('aria-expanded', 'true');
  expect(screen.getByRole('button', { name: '시작하기' })).toHaveAttribute('aria-expanded', 'true');
});
