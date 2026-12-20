import { type DocPath, DOCS } from '@datagsm/core/entities/doc';
import { expect, it } from 'vitest';

import { DOCS_DESCRIPTIONS } from '../config/docsDescriptions';
import { getDocsMetadata } from './docsMetadata';

const paths = Object.keys(DOCS) as DocPath[];

it('문서 경로의 제목·설명·canonical을 준다', () => {
  expect(getDocsMetadata('/oauth/pkce')).toEqual({
    title: 'PKCE 가이드',
    description: DOCS_DESCRIPTIONS['/oauth/pkce'],
    alternates: { canonical: '/oauth/pkce' },
  });
});

// 검색 결과에서 문서를 구분할 수 있도록 제목과 설명이 문서마다 달라야 한다.
it('모든 문서의 제목과 설명이 서로 다르다', () => {
  expect(new Set(paths.map((path) => DOCS[path].title)).size).toBe(paths.length);
  expect(new Set(paths.map((path) => DOCS_DESCRIPTIONS[path])).size).toBe(paths.length);
});

it('설명은 검색 결과에서 잘리지 않을 길이다', () => {
  for (const path of paths) {
    expect(DOCS_DESCRIPTIONS[path].length, path).toBeLessThanOrEqual(120);
  }
});
