import { Badge } from '@datagsm/core/shared/ui/badge';

import { STATUS_STYLES } from '../config/statusStyles';
import type { HistoryStatus } from '../model/types';

export const StatusBadge = ({ status }: { status: HistoryStatus }) => (
  <Badge variant={status === 'OUTAGE' ? 'error' : 'neutral'}>{STATUS_STYLES[status].label}</Badge>
);
