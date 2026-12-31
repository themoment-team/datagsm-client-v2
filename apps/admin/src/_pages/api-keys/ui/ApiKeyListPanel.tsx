import { cn } from '@datagsm/core/shared/lib';
import { Button } from '@datagsm/core/shared/ui/button';
import { EmptyState } from '@datagsm/core/shared/ui/empty-state';
import { ReloadIcon } from '@datagsm/core/shared/ui/icon';
import { ListTable } from '@datagsm/core/shared/ui/list-table';
import { Panel, PanelTitle } from '@datagsm/core/shared/ui/panel-layout';
import { TableCell, TableRow } from '@datagsm/core/shared/ui/table';
import type { ComponentProps } from 'react';

import { formatDate, getApiKeyName } from '../lib/apiKeyDisplay';
import type { ApiKey } from '../model/apiKey';
import type { ApiKeyFilters } from '../model/apiKeyFilters';
import { ApiKeyFilterBar } from './ApiKeyFilterBar';
import { ApiKeyStatusBadge } from './ApiKeyStatusBadge';

const TITLE_ID = 'api-keys-title';

// Figma 폭(32·152·나머지·96·88)에 칸 여백(첫·끝 칸 20, 가운데 칸 16)을 더했다.
// ID는 Figma의 32에 네 자리부터 잘려서, 다섯 자리까지 보이게 52로 넓혔다.
const COLUMNS = [
  { label: 'ID', className: 'w-18' },
  { label: '설명', className: 'w-42' },
  { label: 'API 키' },
  { label: '만료일', className: 'w-28' },
  { label: '상태', className: 'w-27' },
];

interface ApiKeyListPanelProps {
  filters: ApiKeyFilters;
  onFiltersChange: (change: Partial<ApiKeyFilters>) => void;
  apiKeys: ApiKey[];
  totalElements: number | undefined;
  paging: ComponentProps<typeof ListTable>['paging'];
  isFailed: boolean;
  onRetry: () => void;
  selectedId: number | null;
  onSelect: (apiKeyId: number) => void;
}

// Figma "관리자 / API 키 관리"(1089:53033)의 목록 칸이다.
export const ApiKeyListPanel = ({
  filters,
  onFiltersChange,
  apiKeys,
  totalElements,
  paging,
  isFailed,
  onRetry,
  selectedId,
  onSelect,
}: ApiKeyListPanelProps) => {
  const isFiltered = Object.values(filters).some((value) => value !== '');

  const renderBody = () => {
    if (isFailed) {
      return (
        <EmptyState
          title="API 키를 불러오지 못했습니다"
          description="잠시 뒤 다시 시도하세요."
          action={
            <Button variant="secondary" onClick={onRetry}>
              <ReloadIcon />
              다시 시도
            </Button>
          }
        />
      );
    }

    if (totalElements === 0) {
      return isFiltered ? (
        <EmptyState title="조건에 맞는 API 키가 없습니다" description="필터를 바꿔 보세요." />
      ) : (
        <EmptyState
          title="발급된 API 키가 없습니다"
          description="사용자가 API 키를 발급하면 여기에 보입니다."
        />
      );
    }

    return (
      <ListTable columns={COLUMNS} paging={paging} totalElements={totalElements}>
        {apiKeys.map((apiKey) => {
          const isSelected = apiKey.id === selectedId;

          return (
            <TableRow
              key={apiKey.id}
              className={cn('relative', isSelected ? 'bg-row-selected' : 'hover:bg-row-hover')}
            >
              <TableCell>{apiKey.id}</TableCell>
              <TableCell>
                {/* 줄 전체를 누를 수 있게 버튼이 줄 위에 투명하게 펼쳐진다. */}
                <button
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => onSelect(apiKey.id)}
                  className="max-w-full cursor-pointer truncate text-left align-middle after:absolute after:inset-0"
                >
                  {getApiKeyName(apiKey)}
                </button>
              </TableCell>
              <TableCell className="font-mono text-code-12">{apiKey.apiKey}</TableCell>
              <TableCell>{formatDate(apiKey.expiresAt)}</TableCell>
              <TableCell>
                <ApiKeyStatusBadge apiKey={apiKey} />
              </TableCell>
            </TableRow>
          );
        })}
      </ListTable>
    );
  };

  return (
    <Panel
      as="main"
      aria-labelledby={TITLE_ID}
      fill
      className="border-r border-glass-line bg-glass-fill backdrop-blur-glass"
      header={
        <PanelTitle as="h1" id={TITLE_ID}>
          API 키 관리
        </PanelTitle>
      }
    >
      <div className="flex flex-1 flex-col gap-2">
        <ApiKeyFilterBar filters={filters} onChange={onFiltersChange} />
        {renderBody()}
      </div>
    </Panel>
  );
};
