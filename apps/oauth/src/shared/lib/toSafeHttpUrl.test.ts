import { expect, it } from 'vitest';

import { toSafeHttpUrl } from './toSafeHttpUrl';

it('http(s) 주소만 통과시킨다', () => {
  expect(toSafeHttpUrl('https://a.example.com/cb?code=1')).toBe('https://a.example.com/cb?code=1');
  expect(toSafeHttpUrl('http://localhost:3000/cb')).toBe('http://localhost:3000/cb');
  expect(toSafeHttpUrl('javascript:alert(1)')).toBeNull();
  expect(toSafeHttpUrl('data:text/html,hi')).toBeNull();
});

it('상대 주소는 base로 풀고, 문자열이 아니거나 풀 수 없으면 null이다', () => {
  expect(toSafeHttpUrl('/v1/x', 'https://oauth.example.com')).toBe(
    'https://oauth.example.com/v1/x',
  );
  expect(toSafeHttpUrl('/v1/x')).toBeNull();
  expect(toSafeHttpUrl(undefined)).toBeNull();
  expect(toSafeHttpUrl('')).toBeNull();
});
