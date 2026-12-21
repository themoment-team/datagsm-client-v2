import type { Metadata } from 'next';

// 제목과 설명은 루트 레이아웃의 기본값(앱 이름, 앱 설명)을 쓴다.
// canonical은 페이지마다 다르므로 레이아웃이 아니라 페이지에서 정한다.
export const metadata: Metadata = {
  alternates: { canonical: '/' },
};
