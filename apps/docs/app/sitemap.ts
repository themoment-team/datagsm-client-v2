import { DOCS } from '@datagsm/core/entities/doc';
import { createSitemap } from '@datagsm/core/shared/seo';

import { env } from '@/shared/config';

// 문서 경로가 곧 문서 앱 주소이므로 문서 목록(DOCS) 전체를 알린다. 문서를 더하면 따로 고치지 않아도 된다.
const sitemap = () => createSitemap(env.APP_DOCS_URL, Object.keys(DOCS));

export default sitemap;
