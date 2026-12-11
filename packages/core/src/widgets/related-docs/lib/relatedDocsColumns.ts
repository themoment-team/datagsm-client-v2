// 관련 문서 칸이 있는 화면의 칸 구성이다(Figma 화면 177개 조사).
// - triple: 관련 문서 · 목록 · 상세 = 544 : 544 : 560 (예: 애플리케이션 / 목록·상세 1074:52537)
// - half: 관련 문서 · 본문 = 824 : 824 (예: API 키 / 사용 중 1074:52370)
export type RelatedDocsLayoutKind = 'triple' | 'half';

// 접힌 관련 문서 칸 폭 (Figma 970:376).
export const HELP_COLLAPSED_WIDTH = 72;
// 폭을 조절할 때 관련 문서 칸의 최소 폭. 검색창과 문서 경로가 한 줄에 들어가는 폭이다.
export const HELP_MIN_WIDTH = 320;
// 폭을 조절할 때 나머지 칸이 지키는 폭의 합. 칸마다 400이다.
const REST_MIN_WIDTH: Record<RelatedDocsLayoutKind, number> = { triple: 800, half: 400 };

// 관련 문서 칸을 이 폭까지 넓힐 수 있다. 화면이 좁아 최소 폭보다 작으면 최소 폭이다.
export const getHelpMaxWidth = (layout: RelatedDocsLayoutKind, layoutWidth: number) =>
  Math.max(HELP_MIN_WIDTH, layoutWidth - REST_MIN_WIDTH[layout]);

export const clampHelpWidth = (layout: RelatedDocsLayoutKind, width: number, layoutWidth: number) =>
  Math.round(Math.min(Math.max(width, HELP_MIN_WIDTH), getHelpMaxWidth(layout, layoutWidth)));

interface ColumnsState {
  collapsed: boolean;
  // 사용자가 정한 관련 문서 칸 폭(px). null이면 Figma 기본 폭(비율)이다.
  width: number | null;
}

// grid-template-columns 값이다. 접기·펼치기와 폭 조절이 300ms 동안 이어서 바뀌도록 모든 칸을 길이·백분율(calc)로 적는다.
// 브라우저는 fr과 px 사이를 이어 주지 못한다.
// - 관련 문서 칸: 접히면 72, 사용자가 정한 폭이 있으면 그 폭(화면이 줄어도 나머지 칸 최소 폭을 넘지 않게 clamp), 없으면 Figma 비율.
// - triple의 나머지 두 칸: 펼침은 544 : 560, 접힘은 반씩 (Figma 970:25486, 788.5 / 787.5).
// - half의 나머지 칸: 남은 폭 전부.
export const getRelatedDocsColumns = (
  layout: RelatedDocsLayoutKind,
  { collapsed, width }: ColumnsState,
) => {
  const help = collapsed
    ? `${HELP_COLLAPSED_WIDTH}px`
    : width !== null
      ? `clamp(${HELP_MIN_WIDTH}px, ${width}px, calc(100% - ${REST_MIN_WIDTH[layout]}px))`
      : layout === 'triple'
        ? 'calc(100% * 544 / 1648)'
        : '50%';

  if (layout === 'half') return `${help} calc(100% - ${help})`;

  const [list, detail] = collapsed ? [1, 1] : [544, 560];
  const total = list + detail;
  return `${help} calc((100% - ${help}) * ${list} / ${total}) calc((100% - ${help}) * ${detail} / ${total})`;
};
