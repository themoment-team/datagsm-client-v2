import { expect, it } from 'vitest';

import { EXTEND_DAYS_MESSAGE, ExtendApiKeySchema } from './extendApiKeySchema';

it.each([
  ['1', 1],
  ['365', 365],
  [' 30 ', 30],
])('%j은 %i일로 보낸다', (days, expected) => {
  expect(ExtendApiKeySchema.parse({ days })).toEqual({ days: expected });
});

it.each(['', '0', '366', '-1', '1.5', '삼십'])('%j은 막는다', (days) => {
  const result = ExtendApiKeySchema.safeParse({ days });

  expect(result.success).toBe(false);
  expect(result.error?.issues[0]?.message).toBe(EXTEND_DAYS_MESSAGE);
});
