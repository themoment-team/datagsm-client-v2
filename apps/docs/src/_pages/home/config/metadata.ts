import type { Metadata } from 'next';

import { getDocsMetadata } from '@/widgets/docs-page';

// 홈은 문서 '개요'(/)의 설명과 canonical을 쓰고, 탭 제목은 '개요 | …' 대신 사이트 이름만 쓴다.
export const metadata: Metadata = {
  ...getDocsMetadata('/'),
  title: { absolute: 'DataGSM Docs' },
};
