import { render, screen } from '@testing-library/react';
import { expect, it, vi } from 'vitest';

import { NotFoundPage } from './NotFoundPage';

vi.mock('next/navigation', () => ({ usePathname: () => '/nope' }));

it('문서 목록 옆에 404 안내와 문서 개요로 이동 버튼만 렌더한다', () => {
  render(<NotFoundPage />);

  expect(screen.getByRole('navigation', { name: '문서 목록' })).toBeInTheDocument();
  expect(
    screen.getByRole('heading', { level: 1, name: '문서를 찾을 수 없습니다' }),
  ).toBeInTheDocument();
  expect(screen.getByText('404')).toBeInTheDocument();
  expect(screen.getByRole('link', { name: '문서 개요로 이동' })).toHaveAttribute('href', '/');
  expect(screen.queryByRole('link', { name: '이전 페이지' })).not.toBeInTheDocument();
});
