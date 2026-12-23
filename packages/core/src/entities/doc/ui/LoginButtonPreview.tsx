import type { CSSProperties } from 'react';

// 로그인 버튼 디자인 가이드 본문의 정적 미리보기다(v1 LoginButtonInteractiveDemo를 옮김. Figma 문서 화면에는 없다).
// 놓이는 배경 3가지마다 Default Button과 Icon Button을 Pixel Logo·Logotype으로 하나씩 보여 준다.
// 고르는 동작은 두지 않는다. 배경마다 쓰는 CSS는 본문 'CSS 속성' 아래 코드 블록에 있다.
// 배경과 버튼 색은 DataGSM 로그인 버튼의 정해진 브랜드 값이라 테마 토큰이 아닌 고정값을 쓴다.
// 테마와 상관없이 같은 색이어야 하고, 값은 본문 '배경별 색' 표와 같다.

const PREVIEW_BACKGROUNDS = [
  {
    label: '검정 배경',
    background: '#000000',
    button: { backgroundColor: '#FFFFFF', color: '#000000' },
  },
  {
    label: '흰 배경',
    background: '#FFFFFF',
    button: { backgroundColor: '#000000', color: '#FFFFFF' },
  },
  {
    label: '흰 배경 (회색)',
    background: '#FFFFFF',
    button: { backgroundColor: '#EFEFEF', color: '#000000', border: '1px solid #E5E5E5' },
  },
] satisfies { label: string; background: string; button: CSSProperties }[];

type LogoKind = 'pixel' | 'logotype';

// 로고 모양은 문서 앱 public/images/docs의 zip에 든 SVG와 같다. 글자색(currentColor)으로 칠해 배경마다 흰색·검정을 따로 두지 않는다.
// 크기는 v1과 같다: Default Button은 높이 14(문구와 1:1), Icon Button은 높이 10.
const Logo = ({ kind, height }: { kind: LogoKind; height: number }) =>
  kind === 'pixel' ? (
    <svg width={height} height={height} viewBox="0 0 14 14" fill="currentColor" aria-hidden>
      <rect x="0" y="0" width="10" height="2" />
      <rect x="0" y="2" width="4" height="10" />
      <rect x="8" y="2" width="4" height="2" />
      <rect x="10" y="4" width="4" height="6" />
      <rect x="8" y="10" width="4" height="2" />
      <rect x="0" y="12" width="10" height="2" />
    </svg>
  ) : (
    <svg
      width={(height * 38) / 14}
      height={height}
      viewBox="0 0 38 14"
      fill="currentColor"
      aria-hidden
    >
      <path d="M11.0137 0.00292969C14.8268 0.0772199 17.8954 3.18059 17.8955 7C17.8955 10.8195 14.8269 13.9218 11.0137 13.9961V14H0V10.1572H11.0127V10.1533C12.6967 10.0805 14.0399 8.69776 14.04 7.00098C14.04 5.30405 12.6968 3.91948 11.0127 3.84668V3.84375H4.60742L4.6084 3.84277H0V0H11.0137V0.00292969Z" />
      <path d="M26.9863 0.00292969C23.1723 0.0761944 20.1026 3.17993 20.1025 7C20.1025 10.8201 23.1722 13.9228 26.9863 13.9961V14H38V10.1572H26.9854V10.1533C25.3004 10.0815 23.9562 8.69842 23.9561 7.00098C23.9561 5.30339 25.3003 3.91848 26.9854 3.84668V3.84375H33.3906L33.3896 3.84277H38V0H26.9863V0.00292969Z" />
      <path d="M33.5931 5.07861H37.9987V8.92185H29.7383L31.6657 7.00023L33.5931 5.07861Z" />
      <path d="M0 5.07861H4.40554V8.92185H0V5.07861Z" />
    </svg>
  );

const BUTTON_TEXT = 'DataGSM으로 로그인';

// 버튼 모양만 보여 주므로 누를 수 있는 button이 아니라 글자로 그린다. 이름은 Icon Button에만 따로 붙인다.
const DefaultButton = ({ kind, style }: { kind: LogoKind; style: CSSProperties }) => (
  <span
    className="inline-flex h-10 items-center gap-4 rounded-lg px-3 text-label-14 whitespace-nowrap"
    style={style}
  >
    <Logo kind={kind} height={14} />
    {BUTTON_TEXT}
  </span>
);

const IconButton = ({ kind, style }: { kind: LogoKind; style: CSSProperties }) => (
  <span
    role="img"
    aria-label={`${BUTTON_TEXT} (Icon Button)`}
    className="inline-flex size-10 items-center justify-center rounded-full"
    style={style}
  >
    <Logo kind={kind} height={10} />
  </span>
);

// 배경 칸: 모서리 4, 1px line 선(흰 배경이 문서 바탕과 구분되도록), 안쪽 여백 24, 버튼 간격 12.
// 칸 이름은 caption-12 text-muted로 칸 아래에 둔다. 칸이 좁으면 버튼이 다음 줄로 넘어가고,
// 관련 문서 칸처럼 본문이 좁으면 배경 칸이 한 줄에 하나씩 쌓인다(칸 최소 폭 224).
export const LoginButtonPreview = () => (
  <ul
    aria-label="로그인 버튼 미리보기"
    className="grid grid-cols-[repeat(auto-fit,minmax(14rem,1fr))] gap-4"
  >
    {PREVIEW_BACKGROUNDS.map(({ label, background, button }) => (
      <li key={label} className="flex min-w-0 flex-col gap-2">
        <div
          className="flex flex-wrap items-center justify-center gap-3 rounded border border-line p-6"
          style={{ backgroundColor: background }}
        >
          <DefaultButton kind="pixel" style={button} />
          <DefaultButton kind="logotype" style={button} />
          <IconButton kind="pixel" style={button} />
          <IconButton kind="logotype" style={button} />
        </div>
        <span className="text-center text-caption-12 text-foreground-muted">{label}</span>
      </li>
    ))}
  </ul>
);
