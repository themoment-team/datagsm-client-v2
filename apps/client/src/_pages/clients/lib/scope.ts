import type { AvailableScope } from '../model/types';

// 권한 범위 값은 {applicationId}:{scopeName}이다. 화면에는 scopeName만 보여 준다(Figma 'self_read').
// applicationId에는 콜론이 없으므로 첫 콜론 뒤를 쓴다. scopeName에 콜론이 있어도(meal-alert:read) 그대로 남는다.
export const getScopeName = (scope: string) => {
  const index = scope.indexOf(':');

  return index > 0 ? scope.slice(index + 1) : scope;
};

// 첫 콜론 앞의 애플리케이션 ID다. 콜론이 없으면(openid 등) 값 전체를 ID로 본다.
const getApplicationId = (scope: string) => {
  const index = scope.indexOf(':');

  return index > 0 ? scope.slice(0, index) : scope;
};

export interface ScopeGroup {
  applicationId: string;
  // 묶음 제목. 애플리케이션 이름은 중복될 수 있어 이름이 겹치는 묶음은 ID를 함께 적는다.
  title: string;
  scopes: AvailableScope[];
}

// Figma 권한 범위 고르기는 애플리케이션별로 묶는다. 이름은 겹칠 수 있으므로 ID로 묶는다.
// 묶음 순서는 서버 목록에 처음 나온 순서다.
export const groupScopes = (scopes: AvailableScope[]): ScopeGroup[] => {
  const groups = new Map<string, AvailableScope[]>();

  for (const scope of scopes) {
    const applicationId = getApplicationId(scope.scope);
    const group = groups.get(applicationId);
    if (group) group.push(scope);
    else groups.set(applicationId, [scope]);
  }

  const nameCounts = new Map<string, number>();
  for (const [, [first]] of groups) {
    nameCounts.set(first.applicationName, (nameCounts.get(first.applicationName) ?? 0) + 1);
  }

  return [...groups].map(([applicationId, groupScopes]) => {
    const { applicationName } = groupScopes[0];

    return {
      applicationId,
      title:
        (nameCounts.get(applicationName) ?? 0) > 1
          ? `${applicationName} (${applicationId})`
          : applicationName,
      scopes: groupScopes,
    };
  });
};

// 애플리케이션에서 이름이 바뀌거나 지워진 권한은 클라이언트에 예전 값 그대로 남는다(서버가 갱신하지 않는다).
// 사용 가능한 목록에 없는 값을 골라, 폼에서 보이지 않는 채로 요청에 섞여 400이 나지 않게 직접 해제하게 한다.
export const getUnavailableScopes = (scopes: string[], available: AvailableScope[]) => {
  const availableValues = new Set(available.map(({ scope }) => scope));

  return scopes.filter((scope) => !availableValues.has(scope));
};
