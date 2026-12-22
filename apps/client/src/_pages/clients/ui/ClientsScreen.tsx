'use client';

import { useState } from 'react';

import { RelatedDocsLayout } from '@datagsm/core/widgets/related-docs';
import { useQuery } from '@tanstack/react-query';

import { CONSOLE_ROUTES } from '@/shared/routes';

import { clientQueries } from '../api/clientQueries';
import { isNearLimit } from '../lib/usage';
import type { CreatedOauthClient, OauthClient, UsagePeriod } from '../model/types';
import { ClientCreatedDialog } from './ClientCreatedDialog';
import { ClientDetailPanel } from './ClientDetailPanel';
import { ClientFormDialog } from './ClientFormDialog';
import { ClientListPanel } from './ClientListPanel';

type DialogState =
  | { kind: 'create' }
  | { kind: 'edit'; client: OauthClient }
  | { kind: 'created'; client: CreatedOauthClient }
  | null;

// 관련 문서 칸이 강조할 절(/oauth/http의 ## 소제목). Figma 화면마다 강조한 절이다.
// 폼을 열면 엔드포인트, 만든 뒤 secret을 보여 줄 때는 보안, 한도에 가까우면 요청 한도.
const getHelpSection = (dialog: DialogState, nearLimit: boolean) => {
  if (dialog?.kind === 'create' || dialog?.kind === 'edit') return '사용 가능한 엔드포인트';
  if (dialog?.kind === 'created') return '보안';
  if (nearLimit) return '요청 한도';

  return undefined;
};

// Figma "OAuth 클라이언트 / 목록·상세"(1074:52408): 관련 문서 · 목록 · 상세.
// 불러오는 중, 빈 목록, 불러오기 실패는 관련 문서와 목록 두 칸이다(1075:52920, 1075:53032).
// 고른 클라이언트는 화면 상태로 둔다. 고르지 않았거나 고른 클라이언트가 지워지면 목록 첫 클라이언트를 보여 준다.
export const ClientsScreen = () => {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [period, setPeriod] = useState<UsagePeriod>('24h');
  const [dialog, setDialog] = useState<DialogState>(null);
  const list = useQuery(clientQueries.list());
  const clients = list.data?.clients;
  const selected = clients?.find((client) => client.id === selectedId) ?? clients?.[0] ?? null;
  // 상세의 사용량 절과 같은 캐시다. 한도에 가까운지만 보고 관련 문서 절을 고른다.
  const usage = useQuery({
    ...clientQueries.usage(selected?.id ?? '', period),
    enabled: selected !== null,
  });
  const nearLimit = selected !== null && isNearLimit(usage.data?.peakUsagePercent ?? null);
  const closeDialog = () => setDialog(null);

  return (
    <RelatedDocsLayout
      layout={selected ? 'triple' : 'half'}
      // 빈 목록은 Figma처럼 구현 예제를 띄워 첫 클라이언트를 만들 때 참고하게 한다.
      // 폼·완료 창이 열려 있으면 강조할 절이 /oauth/http에 있으므로 목록과 상관없이 그 문서를 띄운다.
      path={clients?.length === 0 && dialog === null ? '/oauth/examples' : '/oauth/http'}
      section={getHelpSection(dialog, nearLimit)}
      docsBasePath={CONSOLE_ROUTES.docs}
    >
      <ClientListPanel
        clients={clients}
        totalElements={list.data?.totalElements}
        isPending={list.isPending}
        onRetry={() => void list.refetch()}
        selectedId={selected?.id ?? null}
        onSelect={setSelectedId}
        onCreate={() => setDialog({ kind: 'create' })}
      />
      {selected && (
        <ClientDetailPanel
          key={selected.id}
          client={selected}
          period={period}
          onPeriodChange={setPeriod}
          onEdit={() => setDialog({ kind: 'edit', client: selected })}
        />
      )}
      {dialog?.kind === 'create' && (
        <ClientFormDialog
          mode="create"
          onClose={closeDialog}
          onCreated={(client) => {
            setSelectedId(client.clientId);
            setDialog({ kind: 'created', client });
          }}
        />
      )}
      {dialog?.kind === 'edit' && (
        <ClientFormDialog mode="edit" client={dialog.client} onClose={closeDialog} />
      )}
      {dialog?.kind === 'created' && (
        <ClientCreatedDialog client={dialog.client} onClose={closeDialog} />
      )}
    </RelatedDocsLayout>
  );
};
