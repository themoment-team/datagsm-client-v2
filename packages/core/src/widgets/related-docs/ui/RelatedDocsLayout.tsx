'use client';

import {
  type KeyboardEvent,
  type PointerEvent,
  type ReactNode,
  useEffect,
  useRef,
  useState,
} from 'react';

import type { DocPath } from '@datagsm/core/entities/doc';
import { cn } from '@datagsm/core/shared/lib';
import { useHelpCollapsed } from '@datagsm/core/shared/ui/help-panel';
import { PanelLayout } from '@datagsm/core/shared/ui/panel-layout';

import {
  clampHelpWidth,
  getHelpDefaultWidth,
  getHelpMaxWidth,
  getRelatedDocsColumns,
  HELP_MIN_WIDTH,
  type RelatedDocsLayoutKind,
} from '../lib/relatedDocsColumns';
import {
  clearRelatedDocsWidth,
  readRelatedDocsWidth,
  saveRelatedDocsWidth,
} from '../model/relatedDocsWidth';
import { RelatedDocsPanel } from './RelatedDocsPanel';

interface RelatedDocsLayoutProps {
  // 칸 구성. triple은 관련 문서 · 목록 · 상세, half는 관련 문서 · 본문(2등분)이다.
  layout: RelatedDocsLayoutKind;
  // 관련 문서 칸에 띄울 문서와 절(RelatedDocsPanel).
  path: DocPath;
  section?: string;
  docsBasePath: string;
  // 관련 문서 칸 오른쪽 칸들. triple은 Panel 두 개, half는 하나다.
  children: ReactNode;
  className?: string;
}

// 키보드(←·→)로 폭을 바꿀 때 한 번에 움직이는 양.
const KEYBOARD_STEP = 16;

// 관련 문서 칸이 있는 기능 화면의 본문이다. 칸 구성, 관련 문서 칸 접기·펼치기, 폭 조절을 한곳에서 맡는다.
// 접힘 여부는 저장하지 않는다(이슈 #54). 1440보다 좁은 화면은 접힌 채로 시작한다(useHelpCollapsed). 폭은 구성마다 쿠키에 저장한다
// (model/relatedDocsWidth, 사용자 요청). 첫 화면에 저장한 폭을 쓰려면 앱 레이아웃에 RelatedDocsWidthScript가 있어야 한다.
// 폭 조절은 Figma에 없고 사용자 요청으로 더했다. 관련 문서 칸 오른쪽 경계(폭 8의 손잡이)를 끌거나,
// 손잡이에 포커스를 두고 ←·→(16씩)·Home(최소)·End(최대)로 바꾼다. 두 번 누르면 Figma 기본 폭으로 돌아간다.
// 끄는 동안에는 칸 폭 애니메이션을 끄고 글자가 선택되지 않게 한다.
export const RelatedDocsLayout = ({
  layout,
  path,
  section,
  docsBasePath,
  children,
  className,
}: RelatedDocsLayoutProps) => {
  const [collapsed, setCollapsed] = useHelpCollapsed();
  // 조절한 폭은 쿠키처럼 칸 구성마다 따로 둔다. 화면 안에서 구성이 바뀌어도(빈 목록 half → triple) 섞이지 않게 한다.
  const [widths, setWidths] = useState<Partial<Record<RelatedDocsLayoutKind, number>>>({});
  const width = widths[layout] ?? null;
  const setWidth = (next: number | null) =>
    setWidths((current) => ({ ...current, [layout]: next ?? undefined }));
  const [resizing, setResizing] = useState(false);
  // 본문 폭. 손잡이의 aria-valuenow·valuemax를 화면 크기에 맞추려고 잰다. 재기 전(서버 렌더 포함)은 0이다.
  const [measuredLayoutWidth, setMeasuredLayoutWidth] = useState(0);
  const layoutRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const layoutElement = layoutRef.current;
    if (!layoutElement) return;
    const measure = () => setMeasuredLayoutWidth(layoutElement.getBoundingClientRect().width);
    measure();
    if (typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(measure);
    observer.observe(layoutElement);
    return () => observer.disconnect();
  }, []);

  const layoutWidth = () => layoutRef.current?.getBoundingClientRect().width ?? 0;
  // 관련 문서 칸이 보이는 폭(px). 칸 폭 CSS(getRelatedDocsColumns)와 같은 순서로 정한 폭 → 저장한 폭 → 기본 폭을 고르고
  // 같은 범위로 줄인다. 창이 줄어 정한 폭이 다 보이지 않을 때도 키보드와 aria-valuenow가 보이는 폭에서 시작한다.
  // 칸 요소를 재지 않고 목표 폭을 계산하므로, 칸 폭 애니메이션 중에 키를 연달아 눌러도 움직임이 쌓인다.
  const visibleWidth = (currentLayoutWidth: number) =>
    clampHelpWidth(
      layout,
      width ?? readRelatedDocsWidth(layout) ?? getHelpDefaultWidth(layout, currentLayoutWidth),
      currentLayoutWidth,
    );

  const resizeTo = (next: number) => {
    const clamped = clampHelpWidth(layout, next, layoutWidth());
    setWidth(clamped);
    return clamped;
  };

  const startResize = (event: PointerEvent<HTMLDivElement>) => {
    if (event.button !== 0) return;
    // 끄는 동안 글자가 선택되지 않게 한다.
    event.preventDefault();
    event.currentTarget.setPointerCapture(event.pointerId);
    setResizing(true);
  };

  const resize = (event: PointerEvent<HTMLDivElement>) => {
    if (!event.currentTarget.hasPointerCapture(event.pointerId)) return;
    const left = layoutRef.current?.getBoundingClientRect().left ?? 0;
    resizeTo(event.clientX - left);
  };

  // 끄는 동안에는 쿠키를 쓰지 않고 놓을 때 한 번 저장한다.
  const endResize = () => {
    setResizing(false);
    if (width !== null) saveRelatedDocsWidth(layout, width);
  };

  const resetWidth = () => {
    clearRelatedDocsWidth(layout);
    setWidth(null);
  };

  const resizeWithKeyboard = (event: KeyboardEvent<HTMLDivElement>) => {
    const keyMoves: Record<string, () => number> = {
      ArrowLeft: () => visibleWidth(layoutWidth()) - KEYBOARD_STEP,
      ArrowRight: () => visibleWidth(layoutWidth()) + KEYBOARD_STEP,
      Home: () => HELP_MIN_WIDTH,
      End: () => getHelpMaxWidth(layout, layoutWidth()),
    };
    const move = keyMoves[event.key];
    if (!move) return;
    event.preventDefault();
    saveRelatedDocsWidth(layout, resizeTo(move()));
  };

  return (
    <PanelLayout
      ref={layoutRef}
      layout={collapsed ? `${layout}-collapsed` : layout}
      style={{ gridTemplateColumns: getRelatedDocsColumns(layout, { collapsed, width }) }}
      className={cn(
        resizing && 'cursor-col-resize transition-none select-none [&_*]:cursor-col-resize',
        className,
      )}
    >
      <div className="relative grid min-h-0 min-w-0">
        <RelatedDocsPanel
          path={path}
          section={section}
          collapsed={collapsed}
          onCollapsedChange={setCollapsed}
          docsBasePath={docsBasePath}
        />
        {!collapsed && (
          <div
            role="separator"
            aria-orientation="vertical"
            aria-label="관련 문서 폭"
            aria-valuemin={HELP_MIN_WIDTH}
            aria-valuemax={getHelpMaxWidth(layout, measuredLayoutWidth)}
            aria-valuenow={measuredLayoutWidth > 0 ? visibleWidth(measuredLayoutWidth) : undefined}
            tabIndex={0}
            onPointerDown={startResize}
            onPointerMove={resize}
            onPointerUp={endResize}
            onPointerCancel={endResize}
            onDoubleClick={resetWidth}
            onKeyDown={resizeWithKeyboard}
            // 1440보다 좁은 화면은 하이드레이션 전에 칸이 접혀 보이므로(HelpPanel) 손잡이도 함께 숨긴다.
            className="group absolute inset-y-0 -right-1 z-10 flex w-2 cursor-col-resize touch-none justify-center max-[1439.98px]:in-has-[[data-help-prerendered]]:hidden"
          >
            <span
              className={cn(
                'w-0.5 group-hover:bg-foreground-muted group-focus-visible:bg-foreground-muted',
                resizing && 'bg-foreground-muted',
              )}
            />
          </div>
        )}
      </div>
      {children}
    </PanelLayout>
  );
};
