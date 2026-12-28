import { expect, it } from 'vitest';

import { isAdminRole } from './account';

it('ADMIN과 ROOT만 관리자로 본다', () => {
  expect(isAdminRole('ADMIN')).toBe(true);
  expect(isAdminRole('ROOT')).toBe(true);
  expect(isAdminRole('USER')).toBe(false);
});
