import type { MDXContent } from 'mdx/types';

// 문서 하나. 문서 앱 화면과 관련 문서 칸이 같은 제목과 본문을 쓴다.
export interface DocEntry {
  // 화면 제목. 문서 앱에서는 h1, 관련 문서 칸에서는 문서 경로 아래 제목이다.
  title: string;
  // 본문(MDX)을 불러온다.
  load: () => Promise<{ default: MDXContent }>;
}
