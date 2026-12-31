import type { ApiKeyListParams } from './apiKey';

// 필터 칸의 값이다. ''는 고르지 않은 상태라 요청에서 뺀다.
export type BooleanFilter = '' | 'true' | 'false';

export interface ApiKeyFilters {
  isExpired: BooleanFilter;
  isRenewable: BooleanFilter;
}

export const DEFAULT_API_KEY_FILTERS: ApiKeyFilters = { isExpired: '', isRenewable: '' };

const toBoolean = (value: BooleanFilter) => (value === '' ? undefined : value === 'true');

export const toApiKeyListParams = ({
  isExpired,
  isRenewable,
}: ApiKeyFilters): Pick<ApiKeyListParams, 'isExpired' | 'isRenewable'> => ({
  isExpired: toBoolean(isExpired),
  isRenewable: toBoolean(isRenewable),
});
