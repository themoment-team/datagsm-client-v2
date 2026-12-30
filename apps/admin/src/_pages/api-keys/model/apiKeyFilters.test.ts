import { expect, it } from 'vitest';

import { toApiKeyListParams } from './apiKeyFilters';

it('고르지 않은 필터는 빼고, 고른 필터는 true·false로 보낸다', () => {
  expect(toApiKeyListParams({ isExpired: '', isRenewable: '' })).toEqual({
    isExpired: undefined,
    isRenewable: undefined,
  });
  expect(toApiKeyListParams({ isExpired: 'true', isRenewable: 'false' })).toEqual({
    isExpired: true,
    isRenewable: false,
  });
});
