import { Badge } from '@datagsm/core/shared/ui/badge';
import type { MDXComponents } from 'mdx/types';

import { DocsTable } from '@/shared/ui/docs-table';

interface CodeBadgesProps {
  items: string[];
}

// Figma 문서 본문 "codes"(예: 905:3615). 헤더 이름, 요청 줄 같은 코드 값을 WF/Badge Code로 간격 8에 늘어놓는다.
// MDX에서 <CodeBadges items={['GET /v1/oauth/authorize', 'code_challenge_method=S256']} />로 쓴다.
const CodeBadges = ({ items }: CodeBadgesProps) => (
  <div className="flex flex-wrap gap-2">
    {items.map((item) => (
      <Badge key={item} variant="code">
        {item}
      </Badge>
    ))}
  </div>
);

// @next/mdx가 App Router에서 요구하는 파일이다. 문서 본문(MDX) 요소의 모양을 Figma "Doc/*" 본문에 맞춘다.
// 줄 사이 간격은 본문을 감싸는 DocsPage가 정한다.
// - 첫 문단: body-16-regular text. 소제목 아래 문단: body-16-regular text-muted (Figma "section/*").
// - 소제목(##): heading-20 text. 화면 제목(h1)은 DocsPage가 그리므로 본문에는 #을 쓰지 않는다.
// - 글 속 코드(`값`): WF/Badge Code. 여러 개를 한 줄에 늘어놓을 때는 CodeBadges를 쓴다.
// - 표는 칸 폭을 정해야 해서 마크다운 표 대신 DocsTable을 쓴다.
// - 목록·강조·링크는 Figma 본문에 없다. v1 문서를 옮길 때 깨지지 않도록 같은 글자 체계로만 맞춰 둔다.
const components: MDXComponents = {
  h2: (props) => <h2 className="text-heading-20 text-foreground" {...props} />,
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
  a: (props) => (
    <a
      className="underline-offset-from-font text-foreground underline decoration-from-font"
      {...props}
    />
  ),
  code: (props) => <Badge variant="code" {...props} />,
  CodeBadges,
  DocsTable,
};

export function useMDXComponents(): MDXComponents {
  return components;
}
