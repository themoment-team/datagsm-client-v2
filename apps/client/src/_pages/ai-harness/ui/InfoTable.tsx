import { cn } from '@datagsm/core/shared/lib';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeaderCell,
  TableRow,
} from '@datagsm/core/shared/ui/table';

export interface InfoRow {
  label: string;
  value: React.ReactNode;
  // 주소·브랜치처럼 코드로 읽는 값은 code-12로 쓴다.
  code?: boolean;
}

// Figma "info table"(항목 · 내용). 항목 칸 폭은 Figma 120이다.
export const InfoTable = ({ rows }: { rows: InfoRow[] }) => (
  <Table>
    <TableHead>
      <TableRow>
        <TableHeaderCell className="w-35">항목</TableHeaderCell>
        <TableHeaderCell>내용</TableHeaderCell>
      </TableRow>
    </TableHead>
    <TableBody>
      {rows.map(({ label, value, code }) => (
        <TableRow key={label}>
          <TableCell className="text-foreground-muted">{label}</TableCell>
          <TableCell className={cn(code && 'font-mono text-code-12')}>{value}</TableCell>
        </TableRow>
      ))}
    </TableBody>
  </Table>
);
