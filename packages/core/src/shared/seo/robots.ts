import type { MetadataRoute } from 'next';

// app/robots.ts가 돌려줄 값이다. 공개 사이트는 모두 허용하고 sitemap 주소를 알려 준다.
export const createPublicRobots = (siteUrl: string): MetadataRoute.Robots => ({
  rules: { userAgent: '*', allow: '/' },
  sitemap: new URL('/sitemap.xml', siteUrl).href,
});

// 로그인 뒤에 쓰는 앱(client, admin, oauth)은 수집을 막는다. 페이지에도 noindex 메타데이터가 붙는다.
// robots.txt만으로는 다른 곳에서 링크된 주소가 색인될 수 있어 둘 다 둔다.
export const PRIVATE_ROBOTS: MetadataRoute.Robots = {
  rules: { userAgent: '*', disallow: '/' },
};
