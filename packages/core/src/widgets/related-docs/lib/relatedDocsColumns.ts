// 관련 문서 칸이 있는 화면의 칸 구성이다(Figma 화면 177개 조사).
// - triple: 관련 문서 · 목록 · 상세 = 544 : 544 : 560 (예: 애플리케이션 / 목록·상세 1074:52537)
// - half: 관련 문서 · 본문 = 824 : 824 (예: API 키 / 사용 중 1074:52370)
export type RelatedDocsLayoutKind = 'triple' | 'half';

// 접힌 관련 문서 칸 폭 (Figma 970:376).
export const HELP_COLLAPSED_WIDTH = 72;
// 폭을 조절할 때 관련 문서 칸의 최소 폭. 검색창과 문서 경로가 한 줄에 들어가는 폭이다.
export const HELP_MIN_WIDTH = 320;
// 관련 문서 칸의 가장 큰 폭. 아주 넓은 화면에서도 이보다 넓히지 않는다.
// 저장한 폭을 받는 상한(model/relatedDocsWidth)과 같아서, 끌거나 End로 정한 폭은 새로고침해도 그대로 돌아온다.
export const HELP_MAX_WIDTH = 4000;
// 폭을 조절할 때 나머지 칸이 지키는 폭의 합. 칸마다 400이다.
const REST_MIN_WIDTH: Record<RelatedDocsLayoutKind, number> = { triple: 800, half: 400 };

// DEFAULT_HELP_WIDTH를 본문 폭(px)으로 계산한 값이다.
export const getHelpDefaultWidth = (layout: RelatedDocsLayoutKind, layoutWidth: number) =>
  layout === 'triple' ? (layoutWidth * 544) / 1648 : layoutWidth / 2;

// 관련 문서 칸을 이 폭까지 넓힐 수 있다. 나머지 칸 최소 폭을 뺀 폭이되 기본 폭보다 작아지지 않는다.
// 1440 화면(본문 1168)의 triple은 1168 - 800 = 368이 기본 폭 386보다 좁다. 368로 줄이면 상세 칸이 Figma 비율보다 넓어져
// 확인 창(AlertPanelPopup)과 폭이 어긋나므로 기본 폭까지는 허용한다. 최소 폭보다 작으면 최소 폭이고, HELP_MAX_WIDTH를 넘지 않는다.
export const getHelpMaxWidth = (layout: RelatedDocsLayoutKind, layoutWidth: number) =>
  Math.min(
    HELP_MAX_WIDTH,
    Math.max(
      HELP_MIN_WIDTH,
      layoutWidth - REST_MIN_WIDTH[layout],
      Math.round(getHelpDefaultWidth(layout, layoutWidth)),
    ),
  );

export const clampHelpWidth = (layout: RelatedDocsLayoutKind, width: number, layoutWidth: number) =>
  Math.round(Math.min(Math.max(width, HELP_MIN_WIDTH), getHelpMaxWidth(layout, layoutWidth)));

// 저장한 관련 문서 칸 폭을 담는 CSS 변수. 그리기 전에 인라인 스크립트가 쿠키에서 읽어 <html>에 넣는다(model/relatedDocsWidth).
export const getRelatedDocsWidthVariable = (layout: RelatedDocsLayoutKind) =>
  `--related-docs-width-${layout}`;

const DEFAULT_HELP_WIDTH: Record<RelatedDocsLayoutKind, string> = {
  triple: 'calc(100% * 544 / 1648)',
  half: '50%',
};

interface ColumnsState {
  collapsed: boolean;
  // 이번에 끌거나 키보드로 정한 관련 문서 칸 폭(px). null이면 저장한 폭(CSS 변수), 그것도 없으면 Figma 기본 폭(비율)이다.
  width: number | null;
}

// grid-template-columns 값이다. 접기·펼치기와 폭 조절이 300ms 동안 이어서 바뀌도록 모든 칸을 길이·백분율(calc)로 적는다.
// 브라우저는 fr과 px 사이를 이어 주지 못한다.
// - 관련 문서 칸: 접히면 72. 펼치면 정한 폭 → 저장한 폭 → Figma 비율 순으로 쓰고, 화면이 줄어도 나머지 칸 최소 폭을
//   넘지 않게 clamp로 막는다(범위는 getHelpMaxWidth와 같다). 위쪽 한계는 Figma 비율보다 작아지지 않으므로 기본 폭은 줄지 않는다.
// - triple의 나머지 두 칸: 펼침은 544 : 560, 접힘은 반씩 (Figma 970:25486, 788.5 / 787.5).
// - half의 나머지 칸: 남은 폭 전부.
export const getRelatedDocsColumns = (
  layout: RelatedDocsLayoutKind,
  { collapsed, width }: ColumnsState,
) => {
  const preferred =
    width !== null
      ? `${width}px`
      : `var(${getRelatedDocsWidthVariable(layout)}, ${DEFAULT_HELP_WIDTH[layout]})`;
  const help = collapsed
    ? `${HELP_COLLAPSED_WIDTH}px`
    : `clamp(${HELP_MIN_WIDTH}px, ${preferred}, min(max(calc(100% - ${REST_MIN_WIDTH[layout]}px), ${DEFAULT_HELP_WIDTH[layout]}), ${HELP_MAX_WIDTH}px))`;

  if (layout === 'half') return `${help} calc(100% - ${help})`;

  const [list, detail] = collapsed ? [1, 1] : [544, 560];
  const total = list + detail;
  return `${help} calc((100% - ${help}) * ${list} / ${total}) calc((100% - ${help}) * ${detail} / ${total})`;
};
