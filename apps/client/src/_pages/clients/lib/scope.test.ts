import { describe, expect, it } from 'vitest';

import { getScopeName, getUnavailableScopes, groupScopes } from './scope';

describe('getScopeName', () => {
  it('첫 콜론 앞의 애플리케이션 ID를 뗀다', () => {
    expect(getScopeName('a1b2c3:self_read')).toBe('self_read');
    expect(getScopeName('a1b2c3:meal-alert:read')).toBe('meal-alert:read');
    expect(getScopeName('openid')).toBe('openid');
  });
});

describe('groupScopes', () => {
  const scope = (applicationId: string, applicationName: string, name: string) => ({
    scope: `${applicationId}:${name}`,
    description: name,
    applicationName,
  });

  it('애플리케이션 ID별로 처음 나온 순서대로 묶는다', () => {
    expect(
      groupScopes([
        scope('app-1', 'DataGSM', 'a'),
        scope('app-2', '급식 알리미', 'b'),
        scope('app-1', 'DataGSM', 'c'),
      ]),
    ).toEqual([
      {
        applicationId: 'app-1',
        title: 'DataGSM',
        scopes: [scope('app-1', 'DataGSM', 'a'), scope('app-1', 'DataGSM', 'c')],
      },
      {
        applicationId: 'app-2',
        title: '급식 알리미',
        scopes: [scope('app-2', '급식 알리미', 'b')],
      },
    ]);
  });

  it('이름이 같은 애플리케이션은 따로 묶고 제목에 ID를 함께 적는다', () => {
    expect(
      groupScopes([scope('app-1', '급식', 'profile'), scope('app-2', '급식', 'profile')]).map(
        ({ applicationId, title }) => ({ applicationId, title }),
      ),
    ).toEqual([
      { applicationId: 'app-1', title: '급식 (app-1)' },
      { applicationId: 'app-2', title: '급식 (app-2)' },
    ]);
  });
});

describe('getUnavailableScopes', () => {
  it('사용 가능한 목록에 없는 권한만 고른다', () => {
    const available = [{ scope: 'app:after', description: '이후', applicationName: '앱' }];

    expect(getUnavailableScopes(['app:before', 'app:after'], available)).toEqual(['app:before']);
  });
});
