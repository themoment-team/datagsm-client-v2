import { cn } from '@datagsm/core/shared/lib';
import { ScrollArea } from '@datagsm/core/shared/ui/scroll-area';

export interface DocsTableColumn {
  // 머리 칸 글자.
  label: string;
  // 칸 폭(px). 비우면 남은 폭을 나눠 쓴다. Figma 표는 앞 칸만 고정 폭이다(코드 64, 단계 40 등).
  width?: number;
  // 코드 값(상태 코드, 필드 이름 등)을 담는 칸이면 code-12 고정폭 글자로 그린다.
  mono?: boolean;
}

interface DocsTableProps {
  columns: DocsTableColumn[];
  // 줄마다 칸 글자를 columns 순서대로 적는다.
  rows: React.ReactNode[][];
  className?: string;
}

// 폭을 정하지 않은 칸이 지키는 가장 작은 글자 폭(px). 칸보다 표가 넓어지면 가로로 스크롤한다.
const FLEXIBLE_COLUMN_MIN_WIDTH = 120;

// 칸 안쪽 여백의 합(px). 첫 칸 왼쪽 12, 마지막 칸 오른쪽 12, 칸 사이 16(앞 칸 오른쪽 여백)이다.
const cellPadding = (index: number, count: number) =>
  (index === 0 ? 12 : 0) + (index === count - 1 ? 12 : 16);

// Figma 문서 본문 "table"(예: 887:3838)을 옮겼다. MDX에서 <DocsTable columns={…} rows={…} />로 쓴다.
// - 바탕 wf/table-fill + WF/Table blur, 모서리 4. 머리: 높이 40, wf/table-head 칠, label-14 text-muted.
// - 줄: 높이 48, 위 1px line 선, label-14 text(mono 칸은 code-12). 칸 사이 16, 양 끝 12.
// - 마크다운 표는 칸 폭과 칸별 글자 모양을 정할 수 없어 이 컴포넌트를 쓴다.
// - 표가 놓인 칸보다 넓으면(좁은 화면의 문서 본문, 최소 320까지 줄어드는 관련 문서 칸) 가로로 스크롤한다.
//   표 최소 폭은 정한 칸 폭과 나머지 칸의 최소 폭(120)의 합이다. 칸이 넓으면 표가 칸 폭을 채운다.
export const DocsTable = ({ columns, rows, className }: DocsTableProps) => (
  <ScrollArea
    orientation="horizontal"
    className={cn('overflow-hidden rounded bg-table-fill backdrop-blur-table', className)}
  >
    <table
      className="w-full table-fixed border-collapse"
      style={{
        minWidth: columns.reduce(
          (sum, column, index) =>
            sum + (column.width ?? FLEXIBLE_COLUMN_MIN_WIDTH) + cellPadding(index, columns.length),
          0,
        ),
      }}
    >
      <thead className="bg-table-head">
        <tr className="h-10">
          {columns.map((column, index) => (
            <th
              key={column.label}
              scope="col"
              style={
                column.width
                  ? { width: column.width + cellPadding(index, columns.length) }
                  : undefined
              }
              className="pr-4 pl-3 text-left text-label-14 text-foreground-muted not-first:pl-0 last:pr-3"
            >
              {column.label}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map((row, rowIndex) => (
          <tr key={rowIndex} className="h-12 border-t border-line">
            {row.map((cell, cellIndex) => (
              <td
                key={cellIndex}
                className={cn(
                  'pr-4 pl-3 wrap-break-word text-foreground not-first:pl-0 last:pr-3',
                  columns[cellIndex]?.mono ? 'font-mono text-code-12' : 'text-label-14',
                )}
              >
                {cell}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  </ScrollArea>
);
