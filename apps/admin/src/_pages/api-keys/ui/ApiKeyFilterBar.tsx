import { SelectField } from '@datagsm/core/shared/ui/select-field';

import type { ApiKeyFilters, BooleanFilter } from '../model/apiKeyFilters';

// 고르지 않은 상태('')의 글자는 Figma처럼 칸 이름이다. 다시 고르면 필터가 풀린다.
const FILTERS = [
  { name: 'isExpired', label: '만료 여부', trueLabel: '만료됨', falseLabel: '사용 가능' },
  { name: 'isRenewable', label: '갱신 여부', trueLabel: '갱신 가능', falseLabel: '갱신 불가' },
] as const;

interface ApiKeyFilterBarProps {
  filters: ApiKeyFilters;
  onChange: (change: Partial<ApiKeyFilters>) => void;
}

export const ApiKeyFilterBar = ({ filters, onChange }: ApiKeyFilterBarProps) => (
  <div role="search" aria-label="API 키 필터" className="flex gap-2">
    {FILTERS.map(({ name, label, trueLabel, falseLabel }) => (
      <SelectField
        key={name}
        aria-label={label}
        className="w-30"
        value={filters[name]}
        onChange={(event) => onChange({ [name]: event.target.value as BooleanFilter })}
      >
        <option value="">{label}</option>
        <option value="true">{trueLabel}</option>
        <option value="false">{falseLabel}</option>
      </SelectField>
    ))}
  </div>
);
