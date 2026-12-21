import { useId } from 'react';

import { CodeBlock } from '@datagsm/core/shared/ui/code-block';
import { Panel, PanelTitle } from '@datagsm/core/shared/ui/panel-layout';
import { TextAnchor, TextLink } from '@datagsm/core/shared/ui/text-button';

import type { DocsAside } from '../model/docsAside';

interface DocsAsidePaneProps {
  aside: DocsAside;
}

// 문서 화면 오른쪽 칸이다. 두 칸 모두 glass-fill 칠과 WF/Glass 블러를 깔고, 맨 오른쪽 칸이라 선은 없다.
// - Figma "Pane/예시"(887:4055): 제목 '예시', 코드 블록(WF/Code block)을 간격 24로 쌓는다.
// - Figma "Pane/관련 문서"(1039:28713) 등 링크 칸: 제목(바로 가기·관련 문서·다음 단계·예제 보기),
//   밑줄 글자 링크(WF/Link, label-14)를 간격 16으로 쌓는다. 링크는 글자 폭만큼만 차지한다.
export const DocsAsidePane = ({ aside }: DocsAsidePaneProps) => {
  const titleId = useId();
  const title = aside.type === 'examples' ? '예시' : aside.title;

  return (
    <Panel
      aria-labelledby={titleId}
      className="bg-glass-fill backdrop-blur-glass"
      header={<PanelTitle id={titleId}>{title}</PanelTitle>}
    >
      {aside.type === 'examples' ? (
        <div className="flex flex-col gap-6">
          {aside.examples.map((example) => (
            <CodeBlock key={example.title} title={example.title} code={example.code} />
          ))}
        </div>
      ) : (
        // 링크 hover 칠(TextLink ::before)이 글자 아래로 4px 나가서 칸이 스크롤되지 않도록 아래 여백 4를 둔다.
        <ul className="flex flex-col items-start gap-4 pb-1">
          {aside.links.map((link) => (
            <li key={link.href}>
              {/* 다른 앱·외부 주소는 다른 배포라 next/link가 아닌 일반 <a>로 간다.
                  내려받을 파일은 화면 이동이 아니므로 앱 안 경로여도 download를 단 일반 <a>로 둔다. */}
              {link.href.startsWith('/') && !link.download ? (
                <TextLink href={link.href}>{link.label}</TextLink>
              ) : (
                <TextAnchor href={link.href} download={link.download}>
                  {link.label}
                </TextAnchor>
              )}
            </li>
          ))}
        </ul>
      )}
    </Panel>
  );
};
