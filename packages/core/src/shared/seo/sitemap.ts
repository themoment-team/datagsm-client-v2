import type { MetadataRoute } from 'next';

// app/sitemap.ts가 돌려줄 값이다. 경로를 앱 배포 주소 기준의 절대 URL로 바꾼다.
export const createSitemap = (siteUrl: string, paths: readonly string[]): MetadataRoute.Sitemap =>
  paths.map((path) => ({ url: new URL(path, siteUrl).href }));
