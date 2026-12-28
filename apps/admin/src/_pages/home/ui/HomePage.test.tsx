import { expect, it, vi } from 'vitest';

import { HomePage } from './HomePage';

const { redirect } = vi.hoisted(() => ({ redirect: vi.fn() }));

vi.mock('next/navigation', () => ({ redirect }));

it('학생 관리로 넘긴다', () => {
  HomePage();

  expect(redirect).toHaveBeenCalledWith('/students');
});
