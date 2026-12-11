import { expect, it } from 'vitest';

import { getDocsNavTrail, isDocsNavGroup } from '../lib/docsNav';
import type { DocsNavItem } from '../model/docsNav';
import { DOCS } from './docs';
import { DOCS_NAV } from './docsNav';

const navHrefs = (items: DocsNavItem[]): string[] =>
  items.flatMap((item) =>
    isDocsNavGroup(item)
      ? [...(item.href ? [item.href] : []), ...navHrefs(item.children)]
      : [item.href],
  );

it('문서 목록(DOCS_NAV)의 모든 경로에 본문이 있고, 모든 본문이 문서 목록에 있다', () => {
  expect(new Set(navHrefs(DOCS_NAV))).toEqual(new Set(Object.keys(DOCS)));
  for (const path of Object.keys(DOCS)) {
    expect(getDocsNavTrail(DOCS_NAV, path).length, path).toBeGreaterThan(0);
  }
});
