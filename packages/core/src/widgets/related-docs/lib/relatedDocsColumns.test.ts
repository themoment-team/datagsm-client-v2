import { describe, expect, it } from 'vitest';

import {
  clampHelpWidth,
  getHelpDefaultWidth,
  getHelpMaxWidth,
  getRelatedDocsColumns,
} from './relatedDocsColumns';

describe('getRelatedDocsColumns', () => {
  it('정한 폭이 없으면 저장한 폭(CSS 변수)을, 그것도 없으면 Figma 비율을 쓴다', () => {
    expect(getRelatedDocsColumns('triple', { collapsed: false, width: null })).toBe(
      [
        'clamp(320px, var(--related-docs-width-triple, calc(100% * 544 / 1648)), min(calc(100% - 800px), 4000px))',
        'calc((100% - clamp(320px, var(--related-docs-width-triple, calc(100% * 544 / 1648)), min(calc(100% - 800px), 4000px))) * 544 / 1104)',
        'calc((100% - clamp(320px, var(--related-docs-width-triple, calc(100% * 544 / 1648)), min(calc(100% - 800px), 4000px))) * 560 / 1104)',
      ].join(' '),
    );
    expect(getRelatedDocsColumns('half', { collapsed: false, width: null })).toBe(
      'clamp(320px, var(--related-docs-width-half, 50%), min(calc(100% - 400px), 4000px)) calc(100% - clamp(320px, var(--related-docs-width-half, 50%), min(calc(100% - 400px), 4000px)))',
    );
  });

  it('접히면 관련 문서 칸은 72이고 3칸의 나머지 두 칸은 반씩 나눈다', () => {
    expect(getRelatedDocsColumns('triple', { collapsed: true, width: 600 })).toBe(
      '72px calc((100% - 72px) * 1 / 2) calc((100% - 72px) * 1 / 2)',
    );
    expect(getRelatedDocsColumns('half', { collapsed: true, width: null })).toBe(
      '72px calc(100% - 72px)',
    );
  });

  it('정한 폭은 나머지 칸 최소 폭을 넘지 않게 clamp로 적는다', () => {
    expect(getRelatedDocsColumns('half', { collapsed: false, width: 700 })).toBe(
      'clamp(320px, 700px, min(calc(100% - 400px), 4000px)) calc(100% - clamp(320px, 700px, min(calc(100% - 400px), 4000px)))',
    );
  });
});

describe('clampHelpWidth', () => {
  it('최소 320, 최대는 나머지 칸 최소 폭(3칸 800, 2등분 400)을 뺀 폭이다', () => {
    expect(clampHelpWidth('triple', 100, 1648)).toBe(320);
    expect(clampHelpWidth('triple', 2000, 1648)).toBe(848);
    expect(clampHelpWidth('half', 2000, 1648)).toBe(1248);
    expect(clampHelpWidth('half', 600.4, 1648)).toBe(600);
  });

  it('화면이 너무 좁아도 최대 폭은 최소 폭보다 작아지지 않는다', () => {
    expect(getHelpMaxWidth('triple', 1000)).toBe(320);
  });

  it('아주 넓은 화면에서도 저장한 폭을 받는 상한 4000을 넘지 않는다', () => {
    expect(getHelpMaxWidth('half', 4600)).toBe(4000);
    expect(clampHelpWidth('half', 5000, 4600)).toBe(4000);
  });
});

describe('getHelpDefaultWidth', () => {
  it('Figma 기본 폭(3칸 544/1648, 2등분 반)을 본문 폭으로 계산한다', () => {
    expect(getHelpDefaultWidth('triple', 1648)).toBe(544);
    expect(getHelpDefaultWidth('half', 1648)).toBe(824);
  });
});
