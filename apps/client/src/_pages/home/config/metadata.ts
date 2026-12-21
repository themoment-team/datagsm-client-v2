import type { Metadata } from 'next';

// 랜딩은 로그인 없이 보는 서비스 소개라 검색 결과에 나오게 한다. 루트 레이아웃이 client 전체에 붙이는
// noindex를 이 페이지에서만 덮어쓴다(robots는 중첩 필드라 통째로 바뀐다). 콘솔 화면과 404는 계속 noindex다.
export const metadata: Metadata = {
  robots: { index: true, follow: true },
  alternates: { canonical: '/' },
};
