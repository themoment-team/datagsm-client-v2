'use client';

import { useEffect, useRef, useState, useSyncExternalStore } from 'react';

import { cn } from '@datagsm/core/shared/lib';
import { HelpTitle } from '@datagsm/core/shared/ui/help-title';
import { ChevronLeftIcon, FileTextIcon } from '@datagsm/core/shared/ui/icon';
import { IconButton } from '@datagsm/core/shared/ui/icon-button';
import { Panel } from '@datagsm/core/shared/ui/panel-layout';
import { SearchField } from '@datagsm/core/shared/ui/search-field';
import { TextAnchor, TextLink } from '@datagsm/core/shared/ui/text-button';

interface HelpPanelProps {
  // 접힘 여부. useHelpCollapsed가 준 값을 넘긴다(1440보다 좁은 화면은 접힌 채로 시작한다).
  // 기능 화면은 core widgets/related-docs의 RelatedDocsLayout이 이 값과 칸 폭을 함께 들고 바꾼다.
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

// 접거나 펼친 뒤 새로 그려진 내용에 붙인다. 폭이 바뀌는 동안 글자가 좁은 칸에서 줄바꿈되며 움직이는 모습이
// 보이지 않도록 폭 전환(300ms)이 끝난 뒤 나타난다. 처음 그려질 때(@starting-style)만 투명에서 시작하고,
// 움직임 줄이기 설정이면 기다리지 않고 바로 보인다.
const fadeInClassName =
  'transition-opacity delay-300 duration-150 starting:opacity-0 motion-reduce:transition-none';
// 펼침은 칸(section)이 유리 바탕이라 그대로 두고 머리·본문·바닥만 나타나게 한다.
const childrenFadeInClassName =
  '*:transition-opacity *:delay-300 *:duration-150 *:starting:opacity-0 motion-reduce:*:transition-none';

// 서버가 보낸 HTML은 화면 폭을 몰라 늘 펼친 모양이다. 1440보다 좁은 화면에서 펼쳐 보였다가 접히지 않도록,
// 하이드레이션 전에는 data-help-prerendered를 보고 PanelLayout이 칸을 72로 줄이고 여기서는 내용을 숨긴다.
const prerenderedClassName = 'max-[1439.98px]:overflow-hidden max-[1439.98px]:*:invisible';
const subscribeNever = () => () => {};

// Figma DataGSMv2 "WF/Help panel"(970:390)을 옮겼다. 화면 왼쪽의 관련 문서 칸이다.
// - 바탕: 펼침·접힘 모두 wf/glass-fill 칠, 오른쪽 1px wf/glass-line 선, WF/Glass(36) 블러(backdrop-blur-glass).
// - 펼침(745:2038, 544): Panel fill 위에 제목 줄(HelpTitle + 접기 버튼)·문서 검색·본문·'문서 사이트에서 열기'.
//   안쪽 여백 24와 사이 간격 32는 Panel이 정한다. fill이라 '문서 사이트에서 열기'는 늘 칸 끝에 있다.
// - 접힘(970:376, 72): 칸 전체가 펼치기 버튼 하나이고 가운데 file-text 아이콘(wf/text)만 있다.
//   PanelLayout 'triple-collapsed'의 첫 칸(72px)에 그대로 들어간다.
// - 접힘 Hover(970:383): glass-fill 위에 wf/hover를 한 겹 더 칠한다. Figma처럼 배경색(glass-fill) 위에
//   배경 이미지로 hover 색을 얹어 두 칠이 겹치게 한다.
// - 접기·펼치기 애니메이션: 칸 폭은 PanelLayout이 300ms 동안 이어서 바꾼다(triple ↔ triple-collapsed).
//   새로 그려진 내용(펼침의 머리·본문·바닥, 접힘의 아이콘)은 폭이 다 바뀐 뒤 150ms 동안 나타난다.
//   페이지를 처음 열 때는 기다리지 않고 바로 보이도록, 칸 안의 버튼으로 접거나 펼친 뒤에만 나타나게 한다.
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
  // 포커스가 칸 안에 있는지. 화면 폭이 1440을 넘나들어 저절로 접히거나 펼쳐질 때(useHelpCollapsed)도 포커스를 잃지 않게 한다.
  const focusWithinRef = useRef(false);
  const [toggled, setToggled] = useState(false);
  const prerendered = useSyncExternalStore(
    subscribeNever,
    () => false,
    () => true,
  );

  const toggle = (next: boolean) => {
    focusTargetRef.current = next;
    setToggled(true);
    onCollapsedChange(next);
  };

  useEffect(() => {
    const target = focusTargetRef.current;
    if (target === null) return;
    focusTargetRef.current = null;
    if (target === collapsed) toggleRef.current?.focus();
  });

  useEffect(() => {
    if (focusWithinRef.current) toggleRef.current?.focus();
  }, [collapsed]);

  const trackFocus = () => {
    focusWithinRef.current = true;
  };
  // 다른 창으로 옮겨 가며 생긴 blur는 document.activeElement가 그대로라 칸을 떠난 것으로 보지 않는다.
  const trackBlur = (event: React.FocusEvent<HTMLElement>) => {
    focusWithinRef.current = event.currentTarget.contains(document.activeElement);
  };

  if (collapsed) {
    return (
      <button
        ref={toggleRef}
        type="button"
        aria-label="관련 문서 펼치기"
        aria-expanded={false}
        onClick={() => toggle(false)}
        onFocus={trackFocus}
        onBlur={trackBlur}
        className={cn(
          'flex h-full min-h-0 w-full cursor-pointer items-center justify-center border-r border-glass-line bg-glass-fill text-foreground backdrop-blur-glass hover:bg-[linear-gradient(var(--color-hover),var(--color-hover))]',
          className,
        )}
      >
        <FileTextIcon className={cn(toggled && fadeInClassName)} />
      </button>
    );
  }

  return (
    <Panel
      aria-label="관련 문서"
      fill
      data-help-prerendered={prerendered ? '' : undefined}
      onFocus={trackFocus}
      onBlur={trackBlur}
      className={cn(
        'border-r border-glass-line bg-glass-fill backdrop-blur-glass',
        toggled && childrenFadeInClassName,
        prerendered && prerenderedClassName,
        className,
      )}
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
          <SearchField label="문서 검색" value={searchValue} onChange={onSearchChange} />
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
