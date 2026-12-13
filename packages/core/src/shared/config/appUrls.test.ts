import { expect, it } from 'vitest';

import { parseEnv } from './appEnv';
import { AppUrlsEnvSchema } from './appUrls';

it('고른 앱 주소가 없으면 throw한다', () => {
  expect(() => parseEnv(AppUrlsEnvSchema.pick({ APP_CLIENT_URL: true }), {})).toThrow(
    'APP_CLIENT_URL: 값이 없습니다',
  );
});

it('앱 주소가 http(s) URL이 아니면 throw한다', () => {
  expect(() =>
    parseEnv(AppUrlsEnvSchema.pick({ APP_STATUS_URL: true }), { APP_STATUS_URL: 'status' }),
  ).toThrow('APP_STATUS_URL: http 또는 https URL이어야 합니다');
});

it('고르지 않은 앱 주소는 받지 않는다', () => {
  expect(
    parseEnv(AppUrlsEnvSchema.pick({ APP_CLIENT_URL: true }), {
      APP_CLIENT_URL: 'https://datagsm.kr',
      APP_DOCS_URL: 'https://docs.datagsm.kr',
    }),
  ).toEqual({ APP_CLIENT_URL: 'https://datagsm.kr' });
});
