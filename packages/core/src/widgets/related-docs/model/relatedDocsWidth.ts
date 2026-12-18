import {
  getRelatedDocsWidthVariable,
  HELP_MAX_WIDTH,
  HELP_MIN_WIDTH,
  type RelatedDocsLayoutKind,
} from '../lib/relatedDocsColumns';

// 사용자가 정한 관련 문서 칸 폭은 칸 구성(triple·half)마다 쿠키에 저장한다. 기본 폭이 구성마다 달라서다.
// 다시 열거나 새로고침해도 이어지게 하려는 사용자 요청이다. 접힘 여부는 저장하지 않는다(이슈 #54).
// 쿠키는 이 앱 주소에만(host-only) 둔다. 관련 문서 칸은 client 앱에만 있어 다른 서브도메인과 나눌 일이 없다.
// 첫 화면부터 저장한 폭으로 그리도록, 그리기 전에 인라인 스크립트(RELATED_DOCS_WIDTH_SCRIPT)가 쿠키를 읽어
// <html>에 CSS 변수로 넣고 칸 폭(getRelatedDocsColumns)이 그 변수를 쓴다. React state로 읽으면 기본 폭으로 그린 뒤 바뀐다.
export const RELATED_DOCS_LAYOUTS = ['triple', 'half'] as const satisfies RelatedDocsLayoutKind[];

const MAX_AGE_SECONDS = 60 * 60 * 24 * 365;

export const getRelatedDocsWidthCookie = (layout: RelatedDocsLayoutKind) =>
  `related-docs-width-${layout}`;

// 쿠키 값을 폭(px)으로 읽는다. 정수이고 폭 조절 범위(HELP_MIN_WIDTH~HELP_MAX_WIDTH) 안일 때만 받는다.
// 끌거나 End로 정할 수 있는 폭과 범위가 같아 저장한 폭은 모두 돌아온다. 화면보다 크면 칸 폭 계산(clamp)이 줄인다.
export const parseRelatedDocsWidth = (value: string | undefined) => {
  if (!value || !/^\d+$/.test(value)) return null;
  const width = Number(value);
  return width >= HELP_MIN_WIDTH && width <= HELP_MAX_WIDTH ? width : null;
};

// 지금 적용된 저장 폭(<html> CSS 변수). 없으면 null이다.
export const readRelatedDocsWidth = (layout: RelatedDocsLayoutKind) =>
  parseRelatedDocsWidth(
    document.documentElement.style
      .getPropertyValue(getRelatedDocsWidthVariable(layout))
      .replace(/px$/, ''),
  );

const buildCookie = (
  layout: RelatedDocsLayoutKind,
  value: string,
  maxAge: number,
  protocol: string,
) =>
  [
    `${getRelatedDocsWidthCookie(layout)}=${value}`,
    'Path=/',
    `Max-Age=${maxAge}`,
    'SameSite=Lax',
    ...(protocol === 'https:' ? ['Secure'] : []),
  ].join('; ');

// 폭을 쿠키에 남기고 CSS 변수도 바로 바꾼다.
export const saveRelatedDocsWidth = (layout: RelatedDocsLayoutKind, width: number) => {
  document.cookie = buildCookie(layout, String(width), MAX_AGE_SECONDS, window.location.protocol);
  document.documentElement.style.setProperty(getRelatedDocsWidthVariable(layout), `${width}px`);
};

// 저장한 폭을 지워 Figma 기본 폭으로 돌린다.
export const clearRelatedDocsWidth = (layout: RelatedDocsLayoutKind) => {
  document.cookie = buildCookie(layout, '', 0, window.location.protocol);
  document.documentElement.style.removeProperty(getRelatedDocsWidthVariable(layout));
};

// 그리기 전에 쿠키의 폭을 <html> CSS 변수로 옮기는 인라인 스크립트다(테마 스크립트와 같은 방식).
// 값 검사는 parseRelatedDocsWidth와 같다. 이 문자열 안의 '\d'는 스크립트의 문자열 리터럴에서 'd'가 되므로 [0-9]를 쓴다.
export const RELATED_DOCS_WIDTH_SCRIPT = `(() => {
  for (const layout of ${JSON.stringify(RELATED_DOCS_LAYOUTS)}) {
    const match = document.cookie.match(new RegExp('(?:^|; )related-docs-width-' + layout + '=([0-9]+)(?:;|$)'));
    const width = match ? Number(match[1]) : 0;
    if (width >= ${HELP_MIN_WIDTH} && width <= ${HELP_MAX_WIDTH}) {
      document.documentElement.style.setProperty('--related-docs-width-' + layout, width + 'px');
    }
  }
})();`;
