import { cn } from '@datagsm/core/shared/lib';
import { ScrollArea } from '@datagsm/core/shared/ui/scroll-area';
import { cva, type VariantProps } from 'class-variance-authority';

// 칸 폭은 Figma 1920 화면(사이드바 272 + 본문 1648)의 값을 비율(fr)로 옮긴 것이다. 화면이 좁아지면 같은 비율로 준다.
// minmax(0, …)는 긴 글자가 칸을 넓히지 못하게 한다.
// 최소 폭은 1168(1440 화면 − 사이드바 272)이고, 더 줄여도 내용이 읽히는 구성만 1008(1280 화면 − 사이드바 272)이다.
// 1280은 FHD 150% 배율이다. 3칸(triple)을 1168보다 줄이면 목록의 이름 열이 40까지 좁아지므로, 1440보다 좁은 화면은
// 관련 문서 칸을 접은 채로 시작한다(useHelpCollapsed). docs-*는 사이드바가 없어 1280 화면에서도 1168에 닿지 않는다.
// 사이드바가 있는 client 콘솔 /docs에서 docs-*를 쓰게 되면 1280 화면에서 160이 잘리므로, 그때 1008로 줄일지 정한다.
// 최소 폭보다 좁으면 AppShell 본문이 가로로 스크롤된다.
// 구성을 바꾸면 칸 폭이 300ms 동안 이어서 바뀐다(관련 문서 접기·펼치기). 움직임 줄이기 설정이면 바로 바뀐다.
// 최소 폭이 다른 구성으로 바뀔 때 칸이 순간 튀지 않게 min-width도 함께 이어서 바꾼다.
const panelLayoutVariants = cva(
  'grid h-dvh min-w-[1168px] grid-rows-1 transition-[grid-template-columns,min-width] duration-300 ease-in-out motion-reduce:transition-none',
  {
    variants: {
      layout: {
        // 관련 문서 · 목록 · 상세
        // 접힌 구성과 칸 폭이 이어서 바뀌도록 fr 대신 백분율(544 : 544 : 560)로 적는다.
        // 브라우저는 fr과 px 사이를 이어 주지 못하고, 길이·백분율끼리만 이어 준다. 칸 사이 간격이 없어 fr과 결과가 같다.
        // 1440보다 좁은 화면은 하이드레이션 전(HelpPanel의 data-help-prerendered)에도 접힌 폭으로 그린다.
        // 칸 폭을 style로 넘기는 RelatedDocsLayout에도 듣도록 !important로 둔다.
        triple:
          'grid-cols-[calc(100%*544/1648)_calc(100%*544/1648)_calc(100%*560/1648)] max-[1439.98px]:has-[[data-help-prerendered]]:min-w-[1008px] max-[1439.98px]:has-[[data-help-prerendered]]:grid-cols-[72px_calc(50%_-_36px)_calc(50%_-_36px)]!',
        // triple에서 관련 문서 칸을 접은 상태 (Figma 970:25486, 72 / 788.5 / 787.5).
        // 접힌 칸은 72로 고정되고 나머지 두 칸이 남은 폭을 반씩 나눈다. 첫 칸에는 Panel 대신 접힌 Help panel이 들어간다.
        'triple-collapsed': 'min-w-[1008px] grid-cols-[72px_calc(50%_-_36px)_calc(50%_-_36px)]',
        // 넓은 본문 · 오른쪽 상세 (관리자 화면 등)
        'main-side': 'min-w-[1008px] grid-cols-[minmax(0,1088fr)_minmax(0,560fr)]',
        // 상태, 내 정보 등
        half: 'min-w-[1008px] grid-cols-2 max-[1439.98px]:has-[[data-help-prerendered]]:grid-cols-[72px_minmax(0,1fr)]!',
        // half에서 관련 문서 칸을 접은 상태. 목록만 있는 화면(AI 하네스 저장소 목록 선택 전 등)의 첫 칸이 관련 문서일 때 쓴다.
        // triple-collapsed와 같이 접힌 칸은 72로 고정되고 나머지 칸이 남은 폭을 모두 쓴다.
        'half-collapsed': 'min-w-[1008px] grid-cols-[72px_minmax(0,1fr)]',
        // 불러오기 실패 등
        single: 'min-w-[1008px] grid-cols-1',
        // 문서 목록 · 본문 · 관련 문서
        'docs-toc': 'grid-cols-[minmax(0,320fr)_minmax(0,1088fr)_minmax(0,240fr)]',
        // 문서 목록 · 본문 · 예시 코드
        'docs-example': 'grid-cols-[minmax(0,320fr)_minmax(0,768fr)_minmax(0,560fr)]',
        // 문서 목록 · 한 칸 (없는 문서 404, Figma 1761:46945)
        'docs-single': 'grid-cols-[minmax(0,320fr)_minmax(0,1328fr)]',
      },
    },
  },
);

interface PanelLayoutProps {
  // 기본값 없이 화면마다 고른다. Figma 화면마다 구성이 다르기 때문이다.
  layout: NonNullable<VariantProps<typeof panelLayoutVariants>['layout']>;
  children: React.ReactNode;
  className?: string;
  // 칸 폭을 layout 대신 직접 정할 때 gridTemplateColumns를 넘긴다. 관련 문서 칸 폭 조절(RelatedDocsLayout)이 쓴다.
  style?: React.CSSProperties;
  ref?: React.Ref<HTMLDivElement>;
}

// 사이드바 오른쪽 본문을 칸(Panel)으로 나눈다. 페이지 높이는 화면 높이로 고정되고, 칸마다 따로 스크롤된다.
// 칸 사이 간격은 없다(Figma 화면 398개 모두 칸이 맞붙어 있다).
export const PanelLayout = ({ layout, children, className, style, ref }: PanelLayoutProps) => (
  <div
    ref={ref}
    // 확인 창(AlertPanelPopup)이 오른쪽 칸과 폭을 맞추려고 읽는다.
    data-panel-layout={layout}
    className={cn(panelLayoutVariants({ layout }), className)}
    style={style}
  >
    {children}
  </div>
);

interface PanelBaseProps {
  // 본문. 칸에서 스크롤되는 부분은 여기뿐이다.
  children: React.ReactNode;
  // 위에 고정되는 부분. 제목 줄(PanelTitle)과 필요하면 그 아래 검색창을 넣는다. 여러 개면 간격 32로 쌓인다.
  header?: React.ReactNode;
  // 본문 아래 부분. 수정·삭제 같은 버튼 줄을 넣는다. 스크롤되지 않는다.
  footer?: React.ReactNode;
  // 본문이 남은 높이를 모두 차지하게 한다. 그러면 바닥은 본문 길이와 상관없이 칸 끝에 고정된다.
  // 관련 문서 칸('문서 사이트에서 열기'), 높이를 재서 행 수를 정하는 관리자 목록 표(안에서 flex-1)가 쓴다.
  fill?: boolean;
  // 칸 바깥 요소. 화면의 주 본문 칸 하나만 main으로 바꿔 보조기기가 본문으로 바로 건너뛰게 한다.
  // 한 화면에 main은 하나뿐이어야 하므로 페이지가 이미 main을 두었으면 쓰지 않는다.
  as?: 'section' | 'main';
  // 칸 바깥(section 또는 main)에 붙는다.
  className?: string;
  // 하이드레이션 전의 관련 문서 칸 표시(HelpPanel). PanelLayout이 읽는다.
  'data-help-prerendered'?: '';
  // 칸 안에 포커스가 있는지 알아야 하는 관련 문서 칸(HelpPanel)이 쓴다.
  onFocus?: React.FocusEventHandler<HTMLElement>;
  onBlur?: React.FocusEventHandler<HTMLElement>;
}

// 칸 이름은 반드시 하나를 받는다. 이름 없는 section은 랜드마크로 노출되지 않아 보조기기가 칸을 구분하지 못한다.
// 보통은 PanelTitle의 id를 aria-labelledby로 넘기고, 제목이 없는 칸만 aria-label을 쓴다.
type PanelLabelProps =
  | { 'aria-labelledby': string; 'aria-label'?: never }
  | { 'aria-label': string; 'aria-labelledby'?: never };

type PanelProps = PanelBaseProps & PanelLabelProps;

// PanelLayout의 칸 하나다. 머리는 위에 고정되고 본문만 스크롤된다 (Figma 1046:41776, 디자이너 확인).
// 바닥은 본문 바로 아래에 온다. 본문이 넘치면 본문이 줄어들며 스크롤되고 바닥은 칸 끝에 남는다 (Figma 칸 78개).
// fill이면 본문이 늘 남은 높이를 채워서 바닥이 처음부터 칸 끝에 있다.
// 안쪽 여백 24와 머리·본문·바닥 사이 간격 32는 모든 칸이 같은 값이다.
// 본문 스크롤 영역은 칸 폭 전체를 써서 막대가 오른쪽 여백 안(끝에서 12px)에 온다.
// 뒤로/앞으로 가기를 하면 본문 스크롤 위치가 되돌아온다(ScrollArea restoreScroll).
export const Panel = ({
  children,
  header,
  footer,
  fill = false,
  as: Tag = 'section',
  className,
  ...rootProps
}: PanelProps) => (
  <Tag className={cn('flex min-h-0 min-w-0 flex-col gap-8 py-6', className)} {...rootProps}>
    {header && <div className="flex shrink-0 flex-col gap-8 px-6">{header}</div>}
    <ScrollArea
      scrollbarInset="panel"
      restoreScroll
      className={fill ? 'flex-1' : undefined}
      // 본문 안 간격은 화면마다 다르므로(Figma 8, 24 등) 정하지 않는다.
      contentClassName={cn('flex flex-col px-6', fill && 'min-h-full')}
    >
      {children}
    </ScrollArea>
    {footer && <div className="shrink-0 px-6">{footer}</div>}
  </Tag>
);
