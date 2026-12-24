import type { UsagePeriod } from '../model/types';

export const CLIENT_URL = {
  // 내가 등록한 클라이언트. 목록은 한 칸에 모두 보이므로 서버 기본 크기(100)로 한 번에 받는다.
  my: '/v1/clients/my',
  create: '/v1/clients',
  detail: (clientId: string) => `/v1/clients/${encodeURIComponent(clientId)}`,
  availableScopes: '/v1/clients/available-scopes',
  usage: (clientId: string, period: UsagePeriod) =>
    `/v1/clients/${encodeURIComponent(clientId)}/usage?period=${period}`,
} as const;
