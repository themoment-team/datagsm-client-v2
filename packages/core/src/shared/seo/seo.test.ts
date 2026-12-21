import { describe, expect, it } from 'vitest';

import { createSiteMetadata } from './metadata';
import { createPublicRobots, PRIVATE_ROBOTS } from './robots';
import { createSitemap } from './sitemap';

const site = {
  siteUrl: 'https://docs.datagsm.kr',
  name: 'DataGSM Docs',
  description: '문서 설명',
};

describe('createSiteMetadata', () => {
  it('배포 주소를 metadataBase로 두고 미리보기 정보를 채운다', () => {
    const metadata = createSiteMetadata({ ...site, indexable: true });

    expect(String(metadata.metadataBase)).toBe('https://docs.datagsm.kr/');
    expect(metadata.title).toEqual({ default: 'DataGSM Docs', template: '%s | DataGSM Docs' });
    expect(metadata.description).toBe('문서 설명');
    expect(metadata.openGraph).toEqual({
      type: 'website',
      siteName: 'DataGSM',
      title: 'DataGSM Docs',
      description: '문서 설명',
      locale: 'ko_KR',
    });
  });

  // 레이아웃의 og:url은 모든 하위 페이지가 물려받아 홈을 가리키게 되므로 두지 않는다.
  it('og:url을 정하지 않는다', () => {
    expect(createSiteMetadata({ ...site, indexable: true }).openGraph).not.toHaveProperty('url');
  });

  it('공개 사이트는 robots를 정하지 않아 색인을 허용한다', () => {
    expect(createSiteMetadata({ ...site, indexable: true })).not.toHaveProperty('robots');
  });

  it('비공개 앱은 noindex, nofollow를 붙인다', () => {
    expect(createSiteMetadata({ ...site, indexable: false }).robots).toEqual({
      index: false,
      follow: false,
    });
  });

  it('canonical은 페이지마다 정하도록 레이아웃에 두지 않는다', () => {
    expect(createSiteMetadata({ ...site, indexable: true })).not.toHaveProperty('alternates');
  });
});

describe('robots', () => {
  it('공개 사이트는 모두 허용하고 sitemap 절대 주소를 알려 준다', () => {
    expect(createPublicRobots('https://status.datagsm.kr')).toEqual({
      rules: { userAgent: '*', allow: '/' },
      sitemap: 'https://status.datagsm.kr/sitemap.xml',
    });
  });

  // 막으면 검색 로봇이 noindex를 읽지 못하므로, 비공개 앱도 수집은 허용하고 sitemap만 알리지 않는다.
  it('비공개 앱은 수집을 막지 않고 sitemap을 알리지 않는다', () => {
    expect(PRIVATE_ROBOTS).toEqual({ rules: { userAgent: '*', allow: '/' } });
  });
});

it('createSitemap은 경로를 배포 주소 기준 절대 URL로 바꾼다', () => {
  expect(createSitemap('https://docs.datagsm.kr', ['/', '/oauth/start'])).toEqual([
    { url: 'https://docs.datagsm.kr/' },
    { url: 'https://docs.datagsm.kr/oauth/start' },
  ]);
});
