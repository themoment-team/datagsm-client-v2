'use client';

import { useId } from 'react';

import { cn } from '@datagsm/core/shared/lib';
import { Button } from '@datagsm/core/shared/ui/button';
import { CopyIcon } from '@datagsm/core/shared/ui/icon';
import { ScrollArea } from '@datagsm/core/shared/ui/scroll-area';
import { toast } from '@datagsm/core/shared/ui/toast';

interface CodeBlockProps {
  // 머리 왼쪽 글자. 언어(cURL)나 파일 이름을 적는다. 복사 버튼의 접근 이름("cURL 복사")에도 쓴다.
  title: string;
  // 보여 주고 복사할 코드. 줄바꿈과 들여쓰기를 그대로 둔다.
  code: string;
  className?: string;
}

// Figma DataGSMv2 "WF/Code block"(node 745:2172)을 옮겼다. 문서 화면의 예시 칸과 문서 본문(MDX의 CodeBlock)이 쓴다.
// 본문은 관련 문서 칸에서도 그려지므로 그 칸을 둔 앱도 루트 레이아웃에 Toaster가 있어야 복사 결과가 보인다(모든 앱에 있다).
// - 바탕 table-head, 모서리 4. 머리: 높이 40, 왼쪽 16·오른쪽 8, 아래 1px line, 제목 label-14 text-muted.
// - 복사: WF/Button Ghost. 결과는 토스트로 알린다.
// - 코드: 여백 16, 글자 code-12. 긴 줄은 접지 않고 가로로 스크롤한다(Figma에 긴 줄 변형이 없어 코드 관례를 따랐다).
// - 머리 줄 전체가 figcaption이다(figcaption은 figure의 첫째 자식이어야 한다). 복사 버튼 글자가 이름에 섞이지 않도록
//   figure의 이름은 aria-labelledby로 제목 글자만 가리킨다.
// - 문법 강조는 하지 않는다. 라이브러리를 더하지 않고 Figma도 한 가지 글자색이다.
export const CodeBlock = ({ title, code, className }: CodeBlockProps) => {
  // clipboard가 없는 환경(HTTPS가 아닌 주소)은 writeText 전에 TypeError가 나므로 함께 catch한다.
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      toast('코드를 복사했습니다', { icon: <CopyIcon /> });
    } catch {
      toast.error('코드를 복사하지 못했습니다');
    }
  };

  const titleId = useId();

  return (
    <figure
      aria-labelledby={titleId}
      className={cn('overflow-hidden rounded bg-table-head', className)}
    >
      <figcaption className="flex h-10 items-center gap-2 border-b border-line pr-2 pl-4">
        <span id={titleId} className="min-w-0 flex-1 truncate text-label-14 text-foreground-muted">
          {title}
        </span>
        <Button
          variant="ghost"
          className="shrink-0"
          aria-label={`${title} 복사`}
          onClick={() => void copy()}
        >
          <CopyIcon />
          복사
        </Button>
      </figcaption>
      <ScrollArea orientation="horizontal" label={`${title} 코드`} contentClassName="p-4">
        <pre className="font-mono text-code-12 text-foreground">
          <code>{code}</code>
        </pre>
      </ScrollArea>
    </figure>
  );
};
