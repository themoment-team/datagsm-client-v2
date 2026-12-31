import type { ServerId } from '@datagsm/core/widgets/server-status';

import type { ServerType } from '../model/types';

// 직접 측정한 서버(core server-status의 id)를 상태 이력 API의 서버와 잇고, Figma의 설명을 붙인다.
export const SERVERS: Record<ServerId, { serverType: ServerType; description: string }> = {
  web: { serverType: 'WEB', description: '웹 프론트엔드 서버' },
  openapi: { serverType: 'OPENAPI', description: '학생·동아리·프로젝트 데이터 API 서버' },
  'oauth-authorization': {
    serverType: 'OAUTH_AUTHORIZATION',
    description: '인증·토큰 발급 서버',
  },
  'oauth-resource': { serverType: 'OAUTH_USERINFO', description: '사용자 리소스·정보 제공 서버' },
};
