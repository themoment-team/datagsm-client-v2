import { describe, expect, it } from 'vitest';

import { getScopeName, groupScopes } from './scope';

describe('getScopeName', () => {
  it('첫 콜론 앞의 애플리케이션 ID를 뗀다', () => {
    expect(getScopeName('a1b2c3:self_read')).toBe('self_read');
    expect(getScopeName('a1b2c3:meal-alert:read')).toBe('meal-alert:read');
    expect(getScopeName('openid')).toBe('openid');
  });
});

describe('groupScopes', () => {
  it('애플리케이션 이름별로 처음 나온 순서대로 묶는다', () => {
    const scope = (applicationName: string, name: string) => ({
      scope: `id:${name}`,
      description: name,
      applicationName,
    });

    expect(
      groupScopes([scope('DataGSM', 'a'), scope('급식 알리미', 'b'), scope('DataGSM', 'c')]),
    ).toEqual([
      { applicationName: 'DataGSM', scopes: [scope('DataGSM', 'a'), scope('DataGSM', 'c')] },
      { applicationName: '급식 알리미', scopes: [scope('급식 알리미', 'b')] },
    ]);
  });
});
