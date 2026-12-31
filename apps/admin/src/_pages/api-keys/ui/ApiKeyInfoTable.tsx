import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeaderCell,
  TableRow,
} from '@datagsm/core/shared/ui/table';

import { formatLongDate } from '../lib/apiKeyDisplay';
import type { ApiKey } from '../model/apiKey';

// 상세 칸과 연장·삭제 창이 함께 쓴다. 설명은 서로 같을 수 있어, 창에서도 ID와 키 값으로 대상을 확인하게 한다.
export const ApiKeyInfoTable = ({ apiKey }: { apiKey: ApiKey }) => (
  <Table>
    <TableHead>
      <TableRow>
        <TableHeaderCell className="w-35">항목</TableHeaderCell>
        <TableHeaderCell>내용</TableHeaderCell>
      </TableRow>
    </TableHead>
    <TableBody>
      <TableRow>
        <TableCell className="text-foreground-muted">ID</TableCell>
        <TableCell>{apiKey.id}</TableCell>
      </TableRow>
      <TableRow>
        <TableCell className="text-foreground-muted">API 키</TableCell>
        <TableCell className="font-mono text-code-12">{apiKey.apiKey}</TableCell>
      </TableRow>
      <TableRow>
        <TableCell className="text-foreground-muted">만료일</TableCell>
        <TableCell>{formatLongDate(apiKey.expiresAt)}</TableCell>
      </TableRow>
    </TableBody>
  </Table>
);
