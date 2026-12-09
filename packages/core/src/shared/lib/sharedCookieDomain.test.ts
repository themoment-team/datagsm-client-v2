import { expect, it } from 'vitest';

import { getSharedCookieDomain } from './sharedCookieDomain';

it.each([
  ['datagsm.kr', 'datagsm.kr'],
  ['docs.datagsm.kr', 'datagsm.kr'],
  ['oauth.stage.datagsm.kr', 'datagsm.kr'],
  ['localhost', undefined],
  ['notdatagsm.kr', undefined],
  ['datagsm.kr.evil.com', undefined],
])('%s에서 공유 쿠키 Domain은 %s', (hostname, domain) => {
  expect(getSharedCookieDomain(hostname)).toBe(domain);
});
