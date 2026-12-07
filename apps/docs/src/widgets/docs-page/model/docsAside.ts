// 문서 화면 오른쪽 칸의 내용이다. 종류에 따라 칸 폭이 정해진다(DocsPage).
// - examples: 예시 코드 칸. 본문 768 · 예시 560 (PanelLayout 'docs-example')
// - links: 바로 가기·관련 문서·다음 단계·예제 보기 칸. 본문 1088 · 링크 240 (PanelLayout 'docs-toc')
export interface DocsExample {
  // 코드 블록 머리 글자. 언어나 파일 이름, 응답 이름(예: '공통 응답 구조')을 적는다.
  title: string;
  code: string;
}

export interface DocsAsideLink {
  label: string;
  // 문서 앱 안 경로(/로 시작)면 앱 안에서 이동하고, 그 밖의 주소는 일반 링크로 연다.
  href: string;
  // 파일 내려받기 링크(로고 묶음 등)면 true. 앱 안 이동이 아니라 download 속성을 단 일반 링크로 연다.
  download?: boolean;
}

export type DocsAside =
  | { type: 'examples'; examples: DocsExample[] }
  | {
      type: 'links';
      title: '바로 가기' | '관련 문서' | '다음 단계' | '예제 보기';
      links: DocsAsideLink[];
    };
