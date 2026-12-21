import type { AvailableScope } from '../model/types';

// 권한 범위 값은 {applicationId}:{scopeName}이다. 화면에는 scopeName만 보여 준다(Figma 'self_read').
// applicationId에는 콜론이 없으므로 첫 콜론 뒤를 쓴다. scopeName에 콜론이 있어도(meal-alert:read) 그대로 남는다.
export const getScopeName = (scope: string) => {
  const index = scope.indexOf(':');

  return index > 0 ? scope.slice(index + 1) : scope;
};

export interface ScopeGroup {
  applicationName: string;
  scopes: AvailableScope[];
}

// Figma 권한 범위 고르기는 애플리케이션 이름별로 묶는다. 묶음 순서는 서버 목록에 처음 나온 순서다.
export const groupScopes = (scopes: AvailableScope[]): ScopeGroup[] => {
  const groups = new Map<string, AvailableScope[]>();

  for (const scope of scopes) {
    const group = groups.get(scope.applicationName);
    if (group) group.push(scope);
    else groups.set(scope.applicationName, [scope]);
  }

  return [...groups].map(([applicationName, groupScopes]) => ({
    applicationName,
    scopes: groupScopes,
  }));
};
