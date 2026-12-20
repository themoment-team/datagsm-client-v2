import { createSitemap } from '@datagsm/core/shared/seo';

import { env } from '@/shared/config';

// 검색 엔진에 알릴 공개 페이지 경로다. 페이지를 더하면 여기에도 더한다.
const sitemap = () => createSitemap(env.APP_PROJECTS_URL, ['/']);

export default sitemap;
