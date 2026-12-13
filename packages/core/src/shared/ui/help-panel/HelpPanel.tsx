'use client';

import { useEffect, useRef } from 'react';

import { cn } from '@datagsm/core/shared/lib';
import { fieldBoxVariants } from '@datagsm/core/shared/ui/form-field';
import { HelpTitle } from '@datagsm/core/shared/ui/help-title';
import { ChevronLeftIcon, FileTextIcon, SearchIcon } from '@datagsm/core/shared/ui/icon';
import { IconButton } from '@datagsm/core/shared/ui/icon-button';
import { Panel } from '@datagsm/core/shared/ui/panel-layout';
import { TextAnchor, TextLink } from '@datagsm/core/shared/ui/text-button';

interface HelpPanelProps {
  // 접힘 여부. 저장하지 않으므로 화면을 옮기거나 새로고침하면 다시 펼쳐진다(이슈 #54).
  // 페이지가 useState(false)로 들고 PanelLayout의 layout('triple' ↔ 'triple-collapsed')도 같은 값으로 바꾼다.
  collapsed: boolean;
  onCollapsedChange: (collapsed: boolean) => void;
  // 제목(HelpTitle)의 연동 상태. 칸 안에서 따로 조작하면 쓰는 쪽이 끄고, 제목을 누르면 onSync로 다시 켠다.
  synced: boolean;
  onSync: () => void;
  // 문서 검색 입력값. 결과를 어떻게 보여 줄지는 쓰는 쪽이 정한다.
  searchValue: string;
  onSearchChange: (value: string) => void;
  // '문서 사이트에서 열기'가 가는 주소. 같은 앱 경로(콘솔 /docs 등)면 Link, 절대 주소면 <a>로 그린다.
  docHref: string;
  // 본문(문서 경로·제목·내용). 칸에서 스크롤되는 부분이다.
  children: React.ReactNode;
  className?: string;
}

// Figma DataGSMv2 "WF/Help panel"(970:390)을 옮겼다. 화면 왼쪽의 관련 문서 칸이다.
// - 바탕: 펼침·접힘 모두 wf/glass-fill 칠, 오른쪽 1px wf/glass-line 선, WF/Glass(36) 블러(backdrop-blur-glass).
// - 펼침(745:2038, 544): Panel fill 위에 제목 줄(HelpTitle + 접기 버튼)·문서 검색·본문·'문서 사이트에서 열기'.
//   안쪽 여백 24와 사이 간격 32는 Panel이 정한다. fill이라 '문서 사이트에서 열기'는 늘 칸 끝에 있다.
// - 접힘(970:376, 72): 칸 전체가 펼치기 버튼 하나이고 가운데 file-text 아이콘(wf/text)만 있다.
//   PanelLayout 'triple-collapsed'의 첫 칸(72px)에 그대로 들어간다.
// - 접힘 Hover(970:383): glass-fill 위에 wf/hover를 한 겹 더 칠한다. Figma처럼 배경색(glass-fill) 위에
//   배경 이미지로 hover 색을 얹어 두 칠이 겹치게 한다.
// 접힘 상태는 controlled로만 받는다. 저장(쿠키·localStorage)하지 않는 것이 요구 사항이라 내부 상태도 두지 않는다.
export const HelpPanel = ({
  collapsed,
  onCollapsedChange,
  synced,
  onSync,
  searchValue,
  onSearchChange,
  docHref,
  children,
  className,
}: HelpPanelProps) => {
  const toggleRef = useRef<HTMLButtonElement>(null);
  // 접기·펼치기 버튼을 누르면 그 버튼이 사라지고 반대 버튼이 새로 그려진다.
  // 키보드 사용자의 포커스가 body로 떨어지지 않도록, 직접 누른 경우에만 새 버튼으로 포커스를 옮긴다.
  // 누른 버튼이 요청한 값을 기억해 두고, 누른 뒤 첫 렌더에서 그 값이 반영됐을 때만 옮긴다.
  // 반영되지 않았으면(부모가 값을 바꾸지 않음) 그 렌더에서 기억을 지워, 나중에 다른 이유로
  // collapsed가 바뀔 때 엉뚱하게 포커스를 가져가지 않게 한다.
  const focusTargetRef = useRef<boolean | null>(null);

  const toggle = (next: boolean) => {
    focusTargetRef.current = next;
    onCollapsedChange(next);
  };

  useEffect(() => {
    const target = focusTargetRef.current;
    if (target === null) return;
    focusTargetRef.current = null;
    if (target === collapsed) toggleRef.current?.focus();
  });

  if (collapsed) {
    return (
      <button
        ref={toggleRef}
        type="button"
        aria-label="관련 문서 펼치기"
        aria-expanded={false}
        onClick={() => toggle(false)}
        className={cn(
          'flex h-full min-h-0 w-full cursor-pointer items-center justify-center border-r border-glass-line bg-glass-fill text-foreground backdrop-blur-glass hover:bg-[linear-gradient(var(--color-hover),var(--color-hover))]',
          className,
        )}
      >
        <FileTextIcon />
      </button>
    );
  }

  return (
    <Panel
      aria-label="관련 문서"
      fill
      className={cn('border-r border-glass-line bg-glass-fill backdrop-blur-glass', className)}
      header={
        <>
          <div className="flex items-center justify-between gap-2">
            <HelpTitle synced={synced} onSync={onSync} />
            <IconButton
              ref={toggleRef}
              aria-label="관련 문서 접기"
              aria-expanded
              onClick={() => toggle(true)}
            >
              <ChevronLeftIcon />
            </IconButton>
          </div>
          {/* Figma "doc search": 높이 48, 좌우 16, 1px line 선, 모서리 4, 왼쪽 search 아이콘(wf/text-muted)과 간격 8.
              TextField에는 입력칸 안 왼쪽 자리가 없어 선·포커스 표시만 fieldBoxVariants로 같이 쓴다. */}
          <label
            className={cn(
              fieldBoxVariants(),
              'flex h-12 cursor-text items-center gap-2 px-4 text-foreground-muted',
            )}
          >
            <SearchIcon />
            <input
              type="search"
              aria-label="문서 검색"
              placeholder="문서 검색"
              value={searchValue}
              onChange={(event) => onSearchChange(event.target.value)}
              className="h-full min-w-0 flex-1 text-body-16-regular text-foreground outline-none placeholder:text-foreground-muted [&::-webkit-search-cancel-button]:appearance-none"
            />
          </label>
        </>
      }
      // 콘솔에서는 같은 앱의 /docs로 가므로(디자이너 확인) next/link(TextLink)로 앱 안에서 이동한다.
      // 절대 주소(다른 배포)면 Link의 앱 안 이동과 prefetch가 동작하지 않아 일반 <a>(TextAnchor)로 그린다(NotFoundLink와 같은 규칙).
      // Figma에 새 탭 표시가 없어 같은 탭에서 연다.
      footer={
        /^https?:\/\//.test(docHref) ? (
          <TextAnchor href={docHref}>문서 사이트에서 열기</TextAnchor>
        ) : (
          <TextLink href={docHref}>문서 사이트에서 열기</TextLink>
        )
      }
    >
      {/* Figma "문서": 문서 경로·제목 묶음과 본문 사이 간격 24. */}
      <div className="flex flex-col gap-6">{children}</div>
    </Panel>
  );
};
