import { Badge } from '@datagsm/core/shared/ui/badge';

import { type ApiKeyStatus, getApiKeyStatus } from '../lib/apiKeyDisplay';
import type { ApiKey } from '../model/apiKey';

const STATUS_LABEL: Record<ApiKeyStatus, string> = {
  expired: '만료됨',
  expiringSoon: '만료 임박',
  active: '사용 중',
};

export const ApiKeyStatusBadge = ({ apiKey }: { apiKey: ApiKey }) => {
  const status = getApiKeyStatus(apiKey);

  return (
    <Badge variant={status === 'expired' ? 'error' : 'neutral'} className="shrink-0">
      {STATUS_LABEL[status]}
    </Badge>
  );
};
