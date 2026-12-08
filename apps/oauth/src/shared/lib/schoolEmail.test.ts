import { expect, it } from 'vitest';

import { parseSchoolEmail } from './schoolEmail';

it.each([
  ['s25008', 's25008@gsm.hs.kr'],
  [' s25008 ', 's25008@gsm.hs.kr'],
  ['s25008@gsm.hs.kr', 's25008@gsm.hs.kr'],
  ['s25008@GSM.HS.KR', 's25008@gsm.hs.kr'],
])('원본 값 "%s"에서 이메일 %s를 만든다', (raw, email) => {
  expect(parseSchoolEmail(raw)).toBe(email);
});

it('검증을 통과하지 않은 값이면 던진다', () => {
  expect(() => parseSchoolEmail('a@b')).toThrow();
});
