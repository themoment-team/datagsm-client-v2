export const ACCOUNT_URL = {
  my: '/v1/accounts/my',
  list: '/v1/accounts',
  // 선생님 계정의 승인(PATCH)과 거절(DELETE)이 같은 주소를 쓴다.
  approval: (accountId: number) => `/v1/accounts/${accountId}/approval`,
} as const;
