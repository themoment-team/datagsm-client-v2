import { render, screen } from '@testing-library/react';
import { expect, it, vi } from 'vitest';

import { HomePage } from './HomePage';

vi.mock('next/navigation', () => ({ usePathname: () => '/' }));

it('HomePage가 문서 목록과 heading을 렌더한다', () => {
  render(<HomePage />);

  expect(screen.getByRole('heading', { level: 1, name: 'DataGSM Docs' })).toBeInTheDocument();
  expect(screen.getByRole('navigation', { name: '문서 목록' })).toBeInTheDocument();
});
