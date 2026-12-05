import { createApiInstance } from '@datagsm/core/shared/api';

import { env } from '@/shared/config';

import 'server-only';

// oauth 앱이 서버에서 부르는 API(세션 조회, 로그인, 계정)는 모두 인가 서버에 있다.
export const serverAxiosInstance = createApiInstance(env.OAUTH_AUTHORIZATION_BASE_URL);
