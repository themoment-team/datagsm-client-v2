import { describe, expect, it } from 'vitest';

import { objectParticle } from './format';

describe('objectParticle', () => {
  it.each([
    ['급식 알리미 웹', '을'],
    ['동아리 출결', '을'],
    ['급식 알리미', '를'],
    ['Meal App', '을(를)'],
    ['', '을(를)'],
  ])('%s 뒤에는 %s', (name, particle) => {
    expect(objectParticle(name)).toBe(particle);
  });
});
