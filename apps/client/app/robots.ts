import { createPublicRobots } from '@datagsm/core/shared/seo';

import { env } from '@/shared/config';

// 랜딩(/)은 검색 결과에 나오게 하므로 sitemap 주소를 알린다. 콘솔 화면은 루트 레이아웃 metadata의 noindex로
// 검색 결과에서 빠지며, 로봇이 그 noindex를 읽을 수 있게 수집은 막지 않는다(core PRIVATE_ROBOTS 주석 참고).
const robots = () => createPublicRobots(env.APP_CLIENT_URL);

export default robots;
