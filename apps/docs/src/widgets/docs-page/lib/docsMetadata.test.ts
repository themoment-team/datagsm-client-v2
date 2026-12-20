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

// Google은 설명을 글자 수가 아니라 표시 폭으로 자른다(한글은 대략 60~80자). 120자는 지나치게 긴 설명만 막는 상한이다.
it('설명이 지나치게 길지 않다', () => {
  for (const path of paths) {
    expect(DOCS_DESCRIPTIONS[path].length, path).toBeLessThanOrEqual(120);
  }
});
