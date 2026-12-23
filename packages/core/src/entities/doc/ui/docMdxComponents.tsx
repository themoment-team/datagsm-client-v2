import Link from 'next/link';

import { Badge } from '@datagsm/core/shared/ui/badge';
import { CodeBlock } from '@datagsm/core/shared/ui/code-block';
import type { MDXComponents } from 'mdx/types';

import { CodeBadges } from './CodeBadges';
import { docAnchorClassName } from './DocAnchor';
import { DocsTable } from './DocsTable';
import { LoginButtonPreview } from './LoginButtonPreview';

// 소제목(##). DocSections가 이 요소를 찾아 본문을 절로 나누므로 따로 이름을 붙여 둔다.
export const DocHeading = (props: React.ComponentProps<'h2'>) => (
  <h2 className="text-heading-20 text-foreground" {...props} />
);

// 문서 본문(MDX) 요소의 모양을 Figma "Doc/*" 본문에 맞춘다. 줄 사이 간격은 DocSections가 정한다.
// - 첫 문단: body-16-regular text. 소제목 아래 문단: body-16-regular text-muted (Figma "section/*").
// - 소제목(##): heading-20 text. 화면 제목은 문서 화면과 관련 문서 칸이 그리므로 본문에는 #을 쓰지 않는다.
// - 글 속 코드(`값`): WF/Badge Code. 여러 개를 한 줄에 늘어놓을 때는 CodeBadges를 쓴다.
// - 표는 칸 폭을 정해야 해서 마크다운 표 대신 DocsTable을 쓴다.
// - 목록·강조·링크는 Figma 본문에 없다. v1 문서를 옮길 때 깨지지 않도록 같은 글자 체계로만 맞춰 둔다.
// - /로 시작하는 링크(문서 사이 이동)는 next/link로 그려 페이지를 다시 불러오지 않고 prefetch한다.
//   관련 문서 칸은 a를 DocAnchor로 덮어쓴다.
// - 배지(Badge)도 import 없이 쓰도록 넣어 둔다. LoginButtonPreview는 로그인 버튼 디자인 가이드만 쓴다.
// - 여러 줄 코드는 CodeBlock(WF/Code block)으로 쓴다: <CodeBlock title="예외 처리 · Java" code={`...`} />.
//   마크다운 코드 펜스(```)는 제목을 넘길 수 없어 쓰지 않는다. 오른쪽 칸이 링크 목록인 문서(SDK 개요 등)가 본문에 코드를 둘 때 쓴다.
// MDX의 components 자리(mdx-components.tsx)를 쓰지 않고 DocContent가 직접 넘긴다. 문서를 띄우는 앱마다 파일을 두지 않기 위해서다.
export const DOC_MDX_COMPONENTS: MDXComponents = {
  h2: DocHeading,
  h3: (props) => <h3 className="text-body-16 text-foreground" {...props} />,
  p: (props) => (
    <p className="text-body-16-regular text-foreground-muted first:text-foreground" {...props} />
  ),
  ul: (props) => (
    <ul className="list-disc pl-6 text-body-16-regular text-foreground-muted" {...props} />
  ),
  ol: (props) => (
    <ol className="list-decimal pl-6 text-body-16-regular text-foreground-muted" {...props} />
  ),
  strong: (props) => <strong className="text-foreground" {...props} />,
  a: ({ href = '', ...props }) =>
    href.startsWith('/') ? (
      <Link href={href} className={docAnchorClassName} {...props} />
    ) : (
      <a href={href} className={docAnchorClassName} {...props} />
    ),
  code: (props) => <Badge variant="code" {...props} />,
  Badge,
  CodeBadges,
  CodeBlock,
  DocsTable,
  LoginButtonPreview,
};
