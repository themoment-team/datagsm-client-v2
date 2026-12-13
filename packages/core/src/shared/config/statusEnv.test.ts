import { expect, it } from 'vitest';

import { parseEnv } from './appEnv';
import { readStatusEnv, StatusEnvSchema } from './statusEnv';

const valid = {
  STATUS_WEB_BASE_URL: 'http://localhost:8081',
  STATUS_OPENAPI_BASE_URL: 'http://localhost:8082',
  STATUS_OAUTH_AUTHORIZATION_BASE_URL: 'http://localhost:8083',
  STATUS_OAUTH_RESOURCE_BASE_URL: 'http://localhost:8084',
};

it('네 서버 주소가 모두 있으면 통과한다', () => {
  expect(parseEnv(StatusEnvSchema, valid)).toEqual(valid);
});

it.each(Object.keys(valid))('%s가 없으면 throw한다', (key) => {
  expect(() => parseEnv(StatusEnvSchema, { ...valid, [key]: undefined })).toThrow(
    `${key}: 값이 없습니다`,
  );
});

it('서버 주소가 http(s) URL이 아니면 throw한다', () => {
  expect(() =>
    parseEnv(StatusEnvSchema, { ...valid, STATUS_OPENAPI_BASE_URL: 'openapi.internal' }),
  ).toThrow('STATUS_OPENAPI_BASE_URL: http 또는 https URL이어야 합니다');
});

it('readStatusEnv는 상태 서버 변수만 골라 온다', () => {
  expect(readStatusEnv({ ...valid, API_BASE_URL: 'http://localhost:8080' })).toEqual(valid);
});
