import { Badge } from '@datagsm/core/shared/ui/badge';

interface CodeBadgesProps {
  items: string[];
}

// Figma 문서 본문 "codes"(예: 905:3615). 헤더 이름, 요청 줄 같은 코드 값을 WF/Badge Code로 간격 8에 늘어놓는다.
// MDX에서 <CodeBadges items={['GET /v1/oauth/authorize', 'code_challenge_method=S256']} />로 쓴다.
export const CodeBadges = ({ items }: CodeBadgesProps) => (
  <div className="flex flex-wrap gap-2">
    {items.map((item) => (
      <Badge key={item} variant="code">
        {item}
      </Badge>
    ))}
  </div>
);
