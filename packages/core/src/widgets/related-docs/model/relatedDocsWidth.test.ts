import { afterEach, describe, expect, it } from 'vitest';

import { getHelpMaxWidth } from '../lib/relatedDocsColumns';
import {
  clearRelatedDocsWidth,
  parseRelatedDocsWidth,
  readRelatedDocsWidth,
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
  it('폭 조절 범위(320~4000) 안의 정수만 받는다', () => {
    expect(parseRelatedDocsWidth('700')).toBe(700);
    expect(parseRelatedDocsWidth('320')).toBe(320);
    expect(parseRelatedDocsWidth(String(getHelpMaxWidth('half', 4600)))).toBe(4000);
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

    expect(readRelatedDocsWidth('half')).toBe(700);

    clearRelatedDocsWidth('half');
    expect(readRelatedDocsWidth('half')).toBeNull();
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

it('아주 넓은 화면에서 End로 정한 가장 큰 폭도 새로고침하면 그대로 돌아온다', () => {
  saveRelatedDocsWidth('half', getHelpMaxWidth('half', 4600));
  document.documentElement.style.removeProperty('--related-docs-width-half');

  new Function(RELATED_DOCS_WIDTH_SCRIPT)();

  expect(readRelatedDocsWidth('half')).toBe(4000);
});
