import { expect, it } from 'vitest';

import { getDocsMetadata } from './docsMetadata';

it('문서 경로의 제목을 탭 제목으로 준다', () => {
  expect(getDocsMetadata('/oauth/pkce')).toEqual({ title: 'PKCE 가이드' });
});
