import type { Metadata } from 'next';

interface SiteMetadataOptions {
  /** 앱 배포 주소(env의 APP_*_URL). 상대 경로 메타데이터와 미리보기 주소의 기준이 된다. */
  siteUrl: string;
  /** 탭 제목과 미리보기 제목. 하위 페이지 제목은 `페이지 | 이름`이 된다. */
  name: string;
  description: string;
  /** 검색 결과에 나와도 되는 공개 사이트(docs, status, projects)만 true. */
  indexable: boolean;
}

// 미리보기에 함께 보이는 서비스 이름이다. 앱 이름(DataGSM Docs 등)은 제목에 들어간다.
const SITE_NAME = 'DataGSM';

// 각 앱 루트 레이아웃의 metadata다. 미리보기 이미지는 앱의 app/opengraph-image.png를 Next가 넣는다.
// canonical은 페이지마다 다르므로 여기서 정하지 않는다. 레이아웃에 두면 모든 하위 페이지가 같은 주소를 가리킨다.
// openGraph·robots 같은 중첩 필드는 하위 세그먼트가 정의하면 합쳐지지 않고 통째로 바뀐다.
// og:url은 두지 않는다. 레이아웃에 두면 모든 하위 페이지가 같은 주소(홈)를 물려받아 canonical과 어긋나고,
// 없으면 공유 플랫폼이 공유한 주소를 그대로 쓴다.
export const createSiteMetadata = ({
  siteUrl,
  name,
  description,
  indexable,
}: SiteMetadataOptions): Metadata => ({
  metadataBase: new URL(siteUrl),
  title: { default: name, template: `%s | ${name}` },
  description,
  openGraph: {
    type: 'website',
    siteName: SITE_NAME,
    title: name,
    description,
    locale: 'ko_KR',
  },
  ...(indexable ? {} : { robots: { index: false, follow: false } }),
});
