import { render, screen } from '@testing-library/react';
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
