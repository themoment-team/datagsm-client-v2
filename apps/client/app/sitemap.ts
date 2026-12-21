import { createSitemap } from '@datagsm/core/shared/seo';

import { env } from '@/shared/config';

// client에서 검색 엔진에 알릴 페이지는 랜딩뿐이다. 콘솔 화면은 로그인이 필요하고 noindex다.
const sitemap = () => createSitemap(env.APP_CLIENT_URL, ['/']);

export default sitemap;
