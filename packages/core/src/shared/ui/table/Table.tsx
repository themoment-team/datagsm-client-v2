import { cn } from '@datagsm/core/shared/lib';
import type { ComponentProps } from 'react';

// Figma DataGSMv2 화면들의 표(목록 표, 정보 표 "항목 · 내용", 문서 안 표)를 옮겼다. 표마다 같은 모양이다.
// - 바탕: wf/table-fill 칠, WF/Table blur(backdrop-blur-table), 모서리 4. 바깥 div가 모서리를 자른다.
// - 머리줄: 높이 40, wf/table-head 칠, 글자 label-14 foreground-muted.
// - 본문 줄: 높이 48(목록 표처럼 두 줄짜리 칸은 쓰는 쪽이 h-16 등으로 덮어쓴다), 위 1px wf/line 선, 글자 label-14 foreground.
// - 줄 좌우 12, 칸 사이 16. 칸마다 좌우 8을 두고 첫·끝 칸만 바깥쪽을 12로 늘려 같은 간격을 만든다.
// - 칸 폭은 Figma처럼 고정 폭 칸(96 등)과 나머지를 채우는 칸으로 나뉜다. table-fixed라 머리줄 칸에 준 폭을 따른다.
//   폭은 칸 여백을 포함한다(border-box). 첫·끝 칸은 Figma 폭 + 20, 가운데 칸은 + 16을 준다(Figma 96인 첫 칸은 w-29).
// 늘어나는 목록을 높이 280 안에서 스크롤하는 표(AGENTS.md)는 아직 쓰는 곳이 없어 이 컴포넌트에 넣지 않았다.
export const Table = ({ className, ...props }: ComponentProps<'table'>) => (
  <div className="w-full overflow-clip rounded bg-table-fill backdrop-blur-table">
    <table
      className={cn(
        'w-full table-fixed border-collapse text-left text-label-14 text-foreground',
        className,
      )}
      {...props}
    />
  </div>
);

export const TableHead = ({ className, ...props }: ComponentProps<'thead'>) => (
  <thead className={cn('bg-table-head text-foreground-muted', className)} {...props} />
);

// 본문 줄마다 위에 선을 긋는다. 첫 줄 위 선이 머리줄과 본문을 나눈다.
export const TableBody = ({ className, ...props }: ComponentProps<'tbody'>) => (
  <tbody className={cn('[&>tr]:border-t [&>tr]:border-line', className)} {...props} />
);

export const TableRow = (props: ComponentProps<'tr'>) => <tr {...props} />;

// th는 브라우저 기본 굵기(bold)를 쓰므로 글자 스타일 토큰을 다시 준다.
export const TableHeaderCell = ({ className, ...props }: ComponentProps<'th'>) => (
  <th
    scope="col"
    className={cn('h-10 px-2 text-label-14 first:pl-3 last:pr-3', className)}
    {...props}
  />
);

export const TableCell = ({ className, ...props }: ComponentProps<'td'>) => (
  <td className={cn('h-12 px-2 wrap-break-word first:pl-3 last:pr-3', className)} {...props} />
);
