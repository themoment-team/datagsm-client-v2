import type { StatusEnv } from '@datagsm/core/shared/config';

import type { MonitoredServer } from '../model/serverStatus';

// 서비스 상태 화면에 표시하는 순서대로 둔다. 서버를 더하거나 빼면 shared/config의 StatusEnvSchema,
// 이 값을 받는 앱(client, status)의 .env.example과 CI·Playwright env도 함께 고친다.
export const toMonitoredServers = (env: StatusEnv): MonitoredServer[] => [
  { id: 'web', label: 'Web', baseUrl: env.STATUS_WEB_BASE_URL },
  { id: 'openapi', label: 'OpenAPI', baseUrl: env.STATUS_OPENAPI_BASE_URL },
  {
    id: 'oauth-authorization',
    label: 'OAuth Authorization',
    baseUrl: env.STATUS_OAUTH_AUTHORIZATION_BASE_URL,
  },
  { id: 'oauth-resource', label: 'OAuth Resource', baseUrl: env.STATUS_OAUTH_RESOURCE_BASE_URL },
];
