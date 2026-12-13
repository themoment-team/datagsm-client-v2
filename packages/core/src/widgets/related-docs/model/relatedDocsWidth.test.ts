import { afterEach, describe, expect, it } from 'vitest';

import {
  clearRelatedDocsWidth,
  parseRelatedDocsWidth,
  RELATED_DOCS_WIDTH_SCRIPT,
  saveRelatedDocsWidth,
} from './relatedDocsWidth';

const clearCookies = () => {
  for (const layout of ['triple', 'half']) {
    document.cookie = `related-docs-width-${layout}=; Max-Age=0; Path=/`;
    document.documentElement.style.removeProperty(`--related-docs-width-${layout}`);
  }
};

afterEach(clearCookies);

describe('parseRelatedDocsWidth', () => {
  it('최소 폭(320)과 4000 사이 정수만 받는다', () => {
    expect(parseRelatedDocsWidth('700')).toBe(700);
    expect(parseRelatedDocsWidth('320')).toBe(320);
    expect(parseRelatedDocsWidth('319')).toBeNull();
    expect(parseRelatedDocsWidth('4001')).toBeNull();
    expect(parseRelatedDocsWidth('700px')).toBeNull();
    expect(parseRelatedDocsWidth(undefined)).toBeNull();
  });
});

describe('saveRelatedDocsWidth · clearRelatedDocsWidth', () => {
  it('구성마다 쿠키와 <html> CSS 변수에 폭을 남기고, 지우면 둘 다 없앤다', () => {
    saveRelatedDocsWidth('half', 700);
    expect(document.cookie).toContain('related-docs-width-half=700');
    expect(document.documentElement.style.getPropertyValue('--related-docs-width-half')).toBe(
      '700px',
    );

    clearRelatedDocsWidth('half');
    expect(document.cookie).not.toContain('related-docs-width-half');
    expect(document.documentElement.style.getPropertyValue('--related-docs-width-half')).toBe('');
  });
});

describe('RELATED_DOCS_WIDTH_SCRIPT', () => {
  it('쿠키의 올바른 폭만 <html> CSS 변수로 옮긴다', () => {
    document.cookie = 'related-docs-width-triple=640; Path=/';
    document.cookie = 'related-docs-width-half=12; Path=/';

    new Function(RELATED_DOCS_WIDTH_SCRIPT)();

    const style = document.documentElement.style;
    expect(style.getPropertyValue('--related-docs-width-triple')).toBe('640px');
    expect(style.getPropertyValue('--related-docs-width-half')).toBe('');
  });
});
