import type { StatusEnv } from '@datagsm/core/shared/config';

import { toMonitoredServers } from '../config/monitoredServers';
import { checkServerStatus } from './checkServerStatus';

import 'server-only';

// 서버들을 동시에 확인한다. 한 서버가 느려도 다른 서버의 측정값에는 영향이 없다.
// 실패도 결과값으로 주므로 reject되지 않는다.
export const getServerStatuses = (env: StatusEnv) =>
  Promise.all(toMonitoredServers(env).map(checkServerStatus));
