'use client';

import Link from 'next/link';

import { cn } from '@datagsm/core/shared/lib';
import { Badge } from '@datagsm/core/shared/ui/badge';
import { Button, buttonVariants } from '@datagsm/core/shared/ui/button';
import { EmptyState } from '@datagsm/core/shared/ui/empty-state';
import { PlusIcon, ReloadIcon } from '@datagsm/core/shared/ui/icon';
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

import { CONSOLE_ROUTES } from '@/shared/routes';

import { harnessRepositoryQueries } from '../api/harnessRepositoryQueries';
import {
  getRepositoryName,
  getRepositoryOwnerLabel,
  getRepositoryRoute,
  isRepositoryAt,
} from '../lib/repository';
import type { SelectedRepository } from '../model/selectedRepository';
import type { HarnessRepository } from '../model/types';

const TITLE_ID = 'harness-list-title';
const SKELETON_ROWS = 5;

interface RepositoryListPanelProps {
  selected: SelectedRepository | null;
  // 빈 목록의 '프로젝트로 이동'이 가는 콘솔 프로젝트 경로
  projectsUrl: string;
}

const RepositoryTable = ({ children }: { children: React.ReactNode }) => (
  <div className="flex flex-col gap-2">
    <Table>
      <TableHead>
        <TableRow>
          <TableHeaderCell>저장소</TableHeaderCell>
          <TableHeaderCell className="w-29">상태</TableHeaderCell>
        </TableRow>
      </TableHead>
      <TableBody>{children}</TableBody>
    </Table>
    <p className="text-label-14 text-foreground-muted">승인된 프로젝트의 저장소만 보입니다.</p>
  </div>
);

// 상태 배지(Figma): 지원 안 함 → 설치 전 → 켜짐·꺼짐. 설정을 읽지 못해 동기화 여부를 모르면 배지를 두지 않는다.
const statusLabel = (repository: HarnessRepository) => {
  if (!repository.supported) return '지원 안 함';
  if (!repository.installed) return '설치 전';
  if (repository.enabled === null) return null;

  return repository.enabled ? '켜짐' : '꺼짐';
};

// Figma "AI 하네스 / 저장소 목록·상세"(1101:104523)의 가운데 칸. 줄을 누르면 그 저장소 주소로 가서 오른쪽에 상세가 열린다.
export const RepositoryListPanel = ({ selected, projectsUrl }: RepositoryListPanelProps) => {
  const { data, isPending, refetch } = useQuery(harnessRepositoryQueries.list());
  const isEmpty = data?.repositories.length === 0;

  const renderBody = () => {
    if (isPending) {
      return (
        <RepositoryTable>
          {Array.from({ length: SKELETON_ROWS }, (_, index) => (
            <TableRow key={index}>
              <TableCell className="h-16">
                <Skeleton className="h-4" />
              </TableCell>
              <TableCell className="h-16">
                <Skeleton className="h-4 w-12" />
              </TableCell>
            </TableRow>
          ))}
        </RepositoryTable>
      );
    }

    // 다시 불러오다 실패해도 받은 목록이 있으면 그대로 보여 준다. 실패 화면은 받은 목록이 없을 때만 그린다.
    if (!data) {
      return (
        <EmptyState
          title="저장소를 불러오지 못했습니다"
          description="잠시 뒤 다시 시도하세요."
          action={
            <Button variant="secondary" onClick={() => void refetch()}>
              <ReloadIcon />
              다시 시도
            </Button>
          }
        />
      );
    }

    if (isEmpty) {
      return (
        <EmptyState
          title="연결할 저장소가 없습니다"
          description="프로젝트를 신청하고 승인을 받으면 프로젝트 저장소가 여기에 나타납니다."
          action={
            <Link href={projectsUrl} className={buttonVariants({ variant: 'secondary' })}>
              <PlusIcon />
              프로젝트로 이동
            </Link>
          }
        />
      );
    }

    return (
      <RepositoryTable>
        {data.repositories.map((repository) => {
          const { owner, repo } = getRepositoryRoute(repository);
          const isSelected = isRepositoryAt(repository, selected);
          const status = statusLabel(repository);

          return (
            <TableRow
              key={repository.url}
              // 줄 전체를 누를 수 있게 첫 칸의 링크가 줄 위에 투명하게 펼쳐진다(after:inset-0).
              className={cn('relative', isSelected ? 'bg-row-selected' : 'hover:bg-row-hover')}
            >
              <TableCell className="h-16">
                <Link
                  href={`${CONSOLE_ROUTES.aiHarness}/repositories/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}`}
                  aria-current={isSelected ? 'page' : undefined}
                  className="flex min-w-0 flex-col gap-0.5 after:absolute after:inset-0"
                >
                  <span className="truncate text-label-14 text-foreground">
                    {getRepositoryName(repository)}
                  </span>
                  <span className="truncate text-caption-12 text-foreground-muted">
                    {[
                      ...repository.projects.map((project) => project.name),
                      getRepositoryOwnerLabel(repository),
                    ].join(' · ')}
                  </span>
                </Link>
              </TableCell>
              <TableCell className="h-16">{status && <Badge>{status}</Badge>}</TableCell>
            </TableRow>
          );
        })}
      </RepositoryTable>
    );
  };

  return (
    <Panel
      aria-labelledby={TITLE_ID}
      fill={!isPending && (!data || isEmpty)}
      className="border-r border-glass-line bg-glass-fill backdrop-blur-glass"
      header={
        <PanelTitle id={TITLE_ID} as="h1">
          AI 하네스
        </PanelTitle>
      }
    >
      {renderBody()}
    </Panel>
  );
};
