import { expect, it } from 'vitest';

import { getDocHref } from './docHref';

it('문서 경로 앞에 basePath를 붙이고 #절은 그대로 둔다', () => {
  expect(getDocHref('/docs', '/oauth/pkce')).toBe('/docs/oauth/pkce');
  expect(getDocHref('/docs', '/oauth/pkce#흐름')).toBe('/docs/oauth/pkce#흐름');
  expect(getDocHref('/docs', '/')).toBe('/docs');
  expect(getDocHref('/docs', '/#개요')).toBe('/docs#개요');
});

it('basePath가 비면(문서 앱) 경로를 그대로 쓴다', () => {
  expect(getDocHref('', '/oauth/pkce')).toBe('/oauth/pkce');
  expect(getDocHref('', '/')).toBe('/');
});
