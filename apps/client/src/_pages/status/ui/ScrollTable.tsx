import { ScrollArea } from '@datagsm/core/shared/ui/scroll-area';
import { Table, TableBody, TableHead, TableRow } from '@datagsm/core/shared/ui/table';

interface ScrollTableProps {
  label: string;
  // 머리줄 칸(TableHeaderCell)들
  head: React.ReactNode;
  // 본문 줄(TableRow)들
  children: React.ReactNode;
}

// 늘어나는 목록(최근 장애, 기록)이라 머리줄을 위에 두고 최대 높이 280 안에서 스크롤한다(AGENTS.md 표 스크롤).
export const ScrollTable = ({ label, head, children }: ScrollTableProps) => (
  <ScrollArea className="max-h-70" label={label}>
    <Table>
      <TableHead className="sticky top-0 z-10">
        <TableRow>{head}</TableRow>
      </TableHead>
      <TableBody>{children}</TableBody>
    </Table>
  </ScrollArea>
);
