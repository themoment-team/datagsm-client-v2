'use client';

import { cn } from '@datagsm/core/shared/lib';
import { Button } from '@datagsm/core/shared/ui/button';
import { EmptyState } from '@datagsm/core/shared/ui/empty-state';
import { PlusIcon, ReloadIcon } from '@datagsm/core/shared/ui/icon';
import { Notice } from '@datagsm/core/shared/ui/notice';
import { Panel, PanelTitle } from '@datagsm/core/shared/ui/panel-layout';
import { Skeleton } from '@datagsm/core/shared/ui/skeleton';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeaderCell,
  TableRow,
} from '@datagsm/core/shared/ui/table';
import { useQuery } from '@tanstack/react-query';

import { clientQueries } from '../api/clientQueries';
import { formatCount } from '../lib/usage';
import type { OauthClient } from '../model/types';
import { UsageRate } from './UsageRate';

const TITLE_ID = 'clients-list-title';
// Figma "케이스 / OAuth 클라이언트 · 불러오는 중"(1075:52920)의 줄 수.
const SKELETON_ROWS = 2;
// 목록에는 클라이언트 ID 앞 8자만 보여 준다(Figma '9f3a1c2e…'). 전체는 상세에서 복사한다.
const SHORT_ID_LENGTH = 8;

interface ClientListPanelProps {
  clients: OauthClient[] | undefined;
  // 서버에 있는 전체 개수. 목록은 첫 페이지(서버 기본 100개)만 받으므로 clients보다 많을 수 있다.
  totalElements: number | undefined;
  isPending: boolean;
  onRetry: () => void;
  selectedId: string | null;
  onSelect: (clientId: string) => void;
  onCreate: () => void;
}

const ClientTable = ({ children }: { children: React.ReactNode }) => (
  <Table>
    <TableHead>
      <TableRow>
        <TableHeaderCell>이름</TableHeaderCell>
        <TableHeaderCell className="w-28">요청 (24시간)</TableHeaderCell>
        <TableHeaderCell className="w-33">사용률</TableHeaderCell>
      </TableRow>
    </TableHead>
    <TableBody>{children}</TableBody>
  </Table>
);

// 줄마다 24시간 사용량을 따로 받는다. 상세에서 24시간을 고르면 같은 캐시를 쓴다.
// 사용량을 받지 못하면 줄표로 두고 목록은 그대로 보여 준다.
const UsageCells = ({ clientId }: { clientId: string }) => {
  const { data, isPending } = useQuery(clientQueries.usage(clientId, '24h'));

  if (isPending) {
    return (
      <>
        <TableCell className="h-16">
          <Skeleton className="h-4 w-12" />
        </TableCell>
        <TableCell className="h-16">
          <Skeleton className="h-4 w-20" />
        </TableCell>
      </>
    );
  }

  return (
    <>
      <TableCell className="h-16">{data ? formatCount(data.totalRequests) : '–'}</TableCell>
      <TableCell className="h-16">
        <UsageRate percent={data?.peakUsagePercent ?? null} />
      </TableCell>
    </>
  );
};

const AddButton = ({ onClick, className }: { onClick: () => void; className?: string }) => (
  <Button variant="secondary" className={className} onClick={onClick}>
    <PlusIcon />
    추가
  </Button>
);

// Figma "OAuth 클라이언트 / 목록·상세"(1074:52408)의 가운데 칸. 줄을 누르면 오른쪽에 그 클라이언트 상세가 열린다.
export const ClientListPanel = ({
  clients,
  totalElements,
  isPending,
  onRetry,
  selectedId,
  onSelect,
  onCreate,
}: ClientListPanelProps) => {
  const isEmpty = clients?.length === 0;

  const renderBody = () => {
    if (isPending) {
      return (
        <div className="flex flex-col gap-2">
          <p role="status" className="sr-only">
            클라이언트를 불러오는 중입니다.
          </p>
          <ClientTable>
            {Array.from({ length: SKELETON_ROWS }, (_, index) => (
              <TableRow key={index}>
                <TableCell className="h-16">
                  <Skeleton className="h-4" />
                </TableCell>
                <TableCell className="h-16">
                  <Skeleton className="h-4" />
                </TableCell>
                <TableCell className="h-16">
                  <Skeleton className="h-4" />
                </TableCell>
              </TableRow>
            ))}
          </ClientTable>
          <AddButton onClick={onCreate} />
        </div>
      );
    }

    // 다시 불러오다 실패해도 받은 목록이 있으면 그대로 보여 준다. 실패 화면은 받은 목록이 없을 때만 그린다.
    if (!clients) {
      return (
        <EmptyState
          title="클라이언트를 불러오지 못했습니다"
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

    // Figma "빈 상태 / OAuth 클라이언트 없음"(1075:53032)
    if (isEmpty) {
      return (
        <EmptyState
          title="클라이언트가 없습니다"
          description="추가를 누르고 첫 클라이언트를 만드세요."
          action={<AddButton onClick={onCreate} />}
        />
      );
    }

    return (
      <div className="flex flex-col gap-2">
        <ClientTable>
          {clients.map((client) => {
            const isSelected = client.id === selectedId;

            return (
              <TableRow
                key={client.id}
                // 줄 전체를 누를 수 있게 첫 칸의 버튼이 줄 위에 투명하게 펼쳐진다(after:inset-0).
                className={cn('relative', isSelected ? 'bg-row-selected' : 'hover:bg-row-hover')}
              >
                <TableCell className="h-16">
                  <button
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => onSelect(client.id)}
                    className="flex w-full min-w-0 cursor-pointer flex-col gap-0.5 text-left after:absolute after:inset-0"
                  >
                    <span className="truncate text-label-14 text-foreground">
                      {client.clientName}
                    </span>
                    <span className="truncate text-caption-12 text-foreground-muted">
                      {client.id.slice(0, SHORT_ID_LENGTH)}…
                    </span>
                  </button>
                </TableCell>
                <UsageCells clientId={client.id} />
              </TableRow>
            );
          })}
        </ClientTable>
        {/* 서버 상한(계정당 50개, datagsm-server#528)이 생기기 전에 만든 클라이언트는 첫 페이지를 넘을 수 있다. 넘는 클라이언트는 여기서 고칠 수 없음을 알린다. */}
        {totalElements !== undefined && totalElements > clients.length && (
          <Notice kind="warning">
            클라이언트 {formatCount(totalElements)}개 중 {formatCount(clients.length)}개만 보입니다.
            나머지는 이 화면에서 수정하거나 삭제할 수 없습니다.
          </Notice>
        )}
        <AddButton onClick={onCreate} />
      </div>
    );
  };

  return (
    <Panel
      aria-labelledby={TITLE_ID}
      fill={!isPending && (!clients || isEmpty)}
      className="border-r border-glass-line bg-glass-fill backdrop-blur-glass"
      header={
        <PanelTitle id={TITLE_ID} as="h1">
          OAuth 클라이언트
        </PanelTitle>
      }
    >
      {renderBody()}
    </Panel>
  );
};
