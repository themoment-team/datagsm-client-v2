import type { MetadataRoute } from 'next';

// app/robots.ts가 돌려줄 값이다. 공개 사이트는 모두 허용하고 sitemap 주소를 알려 준다.
export const createPublicRobots = (siteUrl: string): MetadataRoute.Robots => ({
  rules: { userAgent: '*', allow: '/' },
  sitemap: new URL('/sitemap.xml', siteUrl).href,
});

// 로그인 뒤에 쓰는 앱(client, admin, oauth)은 검색 결과에서 빼되 수집은 막지 않는다.
// 빼는 일은 페이지의 noindex(createSiteMetadata의 indexable: false)가 한다. robots.txt로 막으면 검색 로봇이
// 페이지를 열지 않아 noindex를 읽지 못하고, 다른 곳에 링크된 주소가 내용 없이 검색 결과에 남을 수 있다.
// 알릴 페이지가 없으므로 sitemap은 두지 않는다.
export const PRIVATE_ROBOTS: MetadataRoute.Robots = {
  rules: { userAgent: '*', allow: '/' },
};
