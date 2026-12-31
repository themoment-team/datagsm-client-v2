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

// 발급된 모든 API 키의 목록과 상세다.
// 보고 있는 키는 화면 상태로 고정한다. 처음 보여 주는 첫 키도 마찬가지다. 목록을 다시 받아 순서가 바뀌거나
// 다음 쪽으로 밀려도 그대로 두고, 필터·쪽을 바꾸거나 키가 삭제됐을 때만 비워 첫 키로 옮긴다.
// 상세가 저절로 다른 키로 바뀌면 같은 자리의 버튼으로 엉뚱한 키를 삭제할 수 있다.
export const ApiKeysScreen = () => {
  const [filters, setFilters] = useState(DEFAULT_API_KEY_FILTERS);
  // 키 하나만 주는 API가 없어, 목록에서 밀려나도 보여 줄 수 있게 ID가 아니라 키를 통째로 둔다.
  const [picked, setPicked] = useState<ApiKey | null>(null);
  // 창을 열 때의 키를 붙잡아 둔다. 완료 창이 연장하기 전의 만료일과 비교한다.
  const [dialog, setDialog] = useState<{ kind: 'extend' | 'delete'; apiKey: ApiKey } | null>(null);
  const params = toApiKeyListParams(filters);
  const paging = useListPaging(params);
  const { page, size } = paging;
  const { data, isError, isPlaceholderData, refetch } = useQuery({
    // 높이를 재기 전(null)에는 요청하지 않지만 같은 조건의 캐시는 읽는다. 실제로 요청할 수 없는 0을 써서,
    // 캐시에 남은 빈 목록 때문에 ListTable이 그려지지 않아 높이를 재지 못하는 일을 막는다.
    ...apiKeyQueries.list({ ...params, page, size: size ?? 0 }),
    enabled: size !== null,
    placeholderData: keepPreviousData,
  });
  const apiKeys = data?.apiKeys ?? [];
  // 다시 불러오다 실패해도 받은 목록이 있으면 그대로 보여 준다.
  const isFailed = isError && !data;

  // 고른 키가 목록에 있으면 늘 목록의 새 값으로 맞춘다. 고른 키가 없으면 첫 키를 고르되,
  // 다음 쪽이나 새 필터의 목록을 받는 동안 보이는 이전 목록에서는 고르지 않는다.
  const next = picked
    ? apiKeys.find(({ id }) => id === picked.id)
    : isPlaceholderData
      ? undefined
      : apiKeys[0];
  if (next && next !== picked) setPicked(next);

  const changeFilters = (change: Partial<ApiKeyFilters>) => {
    setFilters((current) => ({ ...current, ...change }));
    setPicked(null);
  };
  const setPage = (nextPage: number) => {
    // 보던 쪽이 없어져 ListTable이 스스로 앞쪽으로 옮길 때는 보던 키를 그대로 둔다.
    const isPageGone = page * (size ?? 0) >= (data?.totalElements ?? 0);
    if (!isPageGone) setPicked(null);
    paging.setPage(nextPage);
  };
  const closeDialog = () => setDialog(null);
  const handleGone = () => {
    setDialog(null);
    setPicked(null);
  };

  return (
    <PanelLayout layout="main-side">
      <ApiKeyListPanel
        filters={filters}
        onFiltersChange={changeFilters}
        apiKeys={apiKeys}
        totalElements={data?.totalElements}
        paging={{ ...paging, setPage }}
        isFailed={isFailed}
        onRetry={() => void refetch()}
        selectedId={picked?.id ?? null}
        onSelect={setPicked}
      />
      <ApiKeyDetailPanel
        apiKey={picked}
        isLoading={!isFailed && data?.totalElements !== 0}
        onExtend={(apiKey) => setDialog({ kind: 'extend', apiKey })}
        onDelete={(apiKey) => setDialog({ kind: 'delete', apiKey })}
      />
      {dialog?.kind === 'extend' && (
        <ExtendApiKeyDialog
          apiKey={dialog.apiKey}
          onClose={closeDialog}
          onExtended={setPicked}
          onGone={handleGone}
        />
      )}
      {dialog?.kind === 'delete' && (
        <DeleteApiKeyDialog apiKey={dialog.apiKey} onClose={closeDialog} onGone={handleGone} />
      )}
    </PanelLayout>
  );
};
