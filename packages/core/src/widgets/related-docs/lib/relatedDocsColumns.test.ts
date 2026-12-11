import { describe, expect, it } from 'vitest';

import { clampHelpWidth, getHelpMaxWidth, getRelatedDocsColumns } from './relatedDocsColumns';

describe('getRelatedDocsColumns', () => {
  it('기본 폭은 Figma 비율이다(3칸 544 : 544 : 560, 2등분 반씩)', () => {
    expect(getRelatedDocsColumns('triple', { collapsed: false, width: null })).toBe(
      'calc(100% * 544 / 1648) calc((100% - calc(100% * 544 / 1648)) * 544 / 1104) calc((100% - calc(100% * 544 / 1648)) * 560 / 1104)',
    );
    expect(getRelatedDocsColumns('half', { collapsed: false, width: null })).toBe(
      '50% calc(100% - 50%)',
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
      'clamp(320px, 700px, calc(100% - 400px)) calc(100% - clamp(320px, 700px, calc(100% - 400px)))',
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
});
