'use client';

import { useState } from 'react';

import { useListPaging } from '@datagsm/core/shared/ui/list-table';
import { PanelLayout } from '@datagsm/core/shared/ui/panel-layout';
import { keepPreviousData, useQuery } from '@tanstack/react-query';

import { apiKeyQueries } from '../api/apiKeyQueries';
import type { ApiKey } from '../model/apiKey';
import {
  type ApiKeyFilters,
  DEFAULT_API_KEY_FILTERS,
  toApiKeyListParams,
} from '../model/apiKeyFilters';
import { ApiKeyDetailPanel } from './ApiKeyDetailPanel';
import { ApiKeyListPanel } from './ApiKeyListPanel';
import { DeleteApiKeyDialog } from './DeleteApiKeyDialog';
import { ExtendApiKeyDialog } from './ExtendApiKeyDialog';

// 발급된 모든 API 키의 목록과 상세다. 고르지 않았거나 고른 키가 목록에서 빠지면 첫 키를 보여 준다.
export const ApiKeysScreen = () => {
  const [filters, setFilters] = useState(DEFAULT_API_KEY_FILTERS);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  // 창을 열 때의 키를 붙잡아 둔다. 처리한 뒤 목록이 바뀌어 선택이 넘어가도 창의 이름과 요청 대상은 그대로다.
  const [dialog, setDialog] = useState<{ kind: 'extend' | 'delete'; apiKey: ApiKey } | null>(null);
  const params = toApiKeyListParams(filters);
  const paging = useListPaging(params);
  const { page, size } = paging;
  const { data, isError, isPlaceholderData, refetch } = useQuery({
    // 높이를 재기 전(null)에는 요청하지 않으므로 1은 서버로 가지 않는다.
    ...apiKeyQueries.list({ ...params, page, size: size ?? 1 }),
    enabled: size !== null,
    placeholderData: keepPreviousData,
  });
  const apiKeys = data?.apiKeys ?? [];
  // 다시 불러오다 실패해도 받은 목록이 있으면 그대로 보여 준다.
  const isFailed = isError && !data;
  const selected = apiKeys.find(({ id }) => id === selectedId) ?? apiKeys[0] ?? null;

  const changeFilters = (change: Partial<ApiKeyFilters>) =>
    setFilters((current) => ({ ...current, ...change }));
  const closeDialog = () => setDialog(null);

  return (
    <PanelLayout layout="main-side">
      <ApiKeyListPanel
        filters={filters}
        onFiltersChange={changeFilters}
        apiKeys={apiKeys}
        totalElements={data?.totalElements}
        paging={paging}
        isFailed={isFailed}
        onRetry={() => void refetch()}
        selectedId={selected?.id ?? null}
        onSelect={setSelectedId}
      />
      <ApiKeyDetailPanel
        apiKey={selected}
        isLoading={!data && !isFailed}
        disabled={isPlaceholderData}
        onExtend={(apiKey) => setDialog({ kind: 'extend', apiKey })}
        onDelete={(apiKey) => setDialog({ kind: 'delete', apiKey })}
      />
      {dialog?.kind === 'extend' && (
        <ExtendApiKeyDialog apiKey={dialog.apiKey} onClose={closeDialog} />
      )}
      {dialog?.kind === 'delete' && (
        <DeleteApiKeyDialog apiKey={dialog.apiKey} onClose={closeDialog} />
      )}
    </PanelLayout>
  );
};
