'use client';

import { useState } from 'react';

import { Badge } from '@datagsm/core/shared/ui/badge';
import { Button } from '@datagsm/core/shared/ui/button';
import { CopyValue } from '@datagsm/core/shared/ui/copy-value';
import { ConfirmDialog } from '@datagsm/core/shared/ui/dialog';
import { CopyIcon, EditIcon, TrashIcon } from '@datagsm/core/shared/ui/icon';
import { Notice } from '@datagsm/core/shared/ui/notice';
import { Panel, PanelTitle } from '@datagsm/core/shared/ui/panel-layout';
import { ScrollArea } from '@datagsm/core/shared/ui/scroll-area';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeaderCell,
  TableRow,
} from '@datagsm/core/shared/ui/table';
import { toast } from '@datagsm/core/shared/ui/toast';
import { useQuery } from '@tanstack/react-query';

import { clientQueries } from '../api/clientQueries';
import { useDeleteClient } from '../api/useDeleteClient';
import { objectParticle, toastClientError } from '../lib/format';
import { getScopeName } from '../lib/scope';
import type { OauthClient, UsagePeriod } from '../model/types';
import { ClientUsageSection } from './ClientUsageSection';

const TITLE_ID = 'client-detail-title';

const Section = ({
  id,
  title,
  children,
}: {
  id: string;
  title: string;
  children: React.ReactNode;
}) => (
  <section aria-labelledby={id} className="flex flex-col gap-2">
    <h3 id={id} className="text-heading-20 text-foreground">
      {title}
    </h3>
    {/* 늘어나는 목록이라 최대 높이 280 안에서 스크롤한다(AGENTS.md 표 스크롤, Figma scroll area). */}
    <ScrollArea
      scrollbarInset="inner"
      className="max-h-70"
      contentClassName="flex flex-col gap-2"
      label={title}
    >
      {children}
    </ScrollArea>
  </section>
);

interface ClientDetailPanelProps {
  client: OauthClient;
  period: UsagePeriod;
  onPeriodChange: (period: UsagePeriod) => void;
  onEdit: () => void;
}

// Figma "OAuth 클라이언트 / 목록·상세"(1074:52408)의 오른쪽 칸과 "삭제 확인"(오른쪽 카드), "삭제 실패".
// 권한 범위 설명은 사용 가능한 권한 범위 목록에서 찾는다. 목록에서 빠진 범위는 이름만 보여 준다.
export const ClientDetailPanel = ({
  client,
  period,
  onPeriodChange,
  onEdit,
}: ClientDetailPanelProps) => {
  const [confirmOpen, setConfirmOpen] = useState(false);
  const { data: availableScopes } = useQuery(clientQueries.availableScopes());
  const deleteClient = useDeleteClient();
  const { clientName } = client;

  // 삭제하면 목록을 다시 받으면서 이 칸이 다른 클라이언트로 바뀌어 사라진다. mutate의 콜백은 칸이 사라지면 불리지 않으므로
  // mutateAsync의 결과를 기다려 토스트를 띄운다.
  const handleDelete = async () => {
    try {
      await deleteClient.mutateAsync(client.id);
      toast('삭제했습니다', {
        description: `'${clientName}' 클라이언트를 지웠습니다.`,
        icon: <TrashIcon />,
      });
    } catch (error) {
      toastClientError(error, '클라이언트를 삭제하지 못했습니다');
    } finally {
      setConfirmOpen(false);
    }
  };

  return (
    <Panel
      aria-labelledby={TITLE_ID}
      className="bg-glass-fill backdrop-blur-glass"
      header={<PanelTitle id={TITLE_ID}>{clientName}</PanelTitle>}
      footer={
        <div className="flex gap-2 [&>*]:flex-1">
          <Button variant="secondary" onClick={() => setConfirmOpen(true)}>
            <TrashIcon />
            삭제
          </Button>
          <Button onClick={onEdit}>
            <EditIcon />
            수정
          </Button>
        </div>
      }
    >
      <div className="flex flex-col gap-6">
        <ClientUsageSection clientId={client.id} period={period} onPeriodChange={onPeriodChange} />
        <div className="flex flex-col gap-2">
          <p className="text-label-14 text-foreground-muted">클라이언트 ID</p>
          <CopyValue
            value={client.id}
            copyLabel="클라이언트 ID 복사"
            onCopy={() =>
              toast('복사했습니다', {
                description: '클라이언트 ID를 클립보드에 넣었습니다.',
                icon: <CopyIcon />,
              })
            }
            onCopyError={() => toast.error('클라이언트 ID를 복사하지 못했습니다')}
          />
        </div>
        <Table>
          <TableHead>
            <TableRow>
              <TableHeaderCell className="w-35">항목</TableHeaderCell>
              <TableHeaderCell>내용</TableHeaderCell>
            </TableRow>
          </TableHead>
          <TableBody>
            <TableRow>
              <TableCell className="text-foreground-muted">서비스 이름</TableCell>
              <TableCell>{client.serviceName}</TableCell>
            </TableRow>
          </TableBody>
        </Table>
        <Section id="client-redirect-urls-title" title="리다이렉트 URL">
          <ul className="flex flex-col gap-2 font-mono text-code-12 text-foreground">
            {client.redirectUrl.map((url) => (
              <li key={url} className="break-all">
                {url}
              </li>
            ))}
          </ul>
        </Section>
        <Section id="client-scopes-title" title="권한 범위">
          <ul className="flex flex-col gap-2">
            {client.scopes.map((scope) => (
              <li key={scope} className="flex items-center gap-2">
                <Badge variant="code" className="shrink-0">
                  {getScopeName(scope)}
                </Badge>
                <span className="min-w-0 flex-1 text-label-14 text-foreground">
                  {availableScopes?.find((candidate) => candidate.scope === scope)?.description}
                </span>
              </li>
            ))}
          </ul>
        </Section>
      </div>
      <ConfirmDialog
        open={confirmOpen}
        title={`'${clientName}'${objectParticle(clientName)} 삭제할까요?`}
        step="1 / 1"
        confirmLabel={deleteClient.isPending ? '삭제하는 중…' : '삭제'}
        pending={deleteClient.isPending}
        onConfirm={() => void handleDelete()}
        onCancel={() => setConfirmOpen(false)}
      >
        <p>이 클라이언트로 로그인하던 서비스는 더 이상 로그인할 수 없습니다.</p>
        <Notice kind="warning">삭제하면 되돌릴 수 없습니다.</Notice>
      </ConfirmDialog>
    </Panel>
  );
};
