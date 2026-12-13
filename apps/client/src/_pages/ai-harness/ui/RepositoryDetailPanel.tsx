'use client';

import { useState } from 'react';

import Link from 'next/link';

import { ApiError } from '@datagsm/core/shared/api';
import { Badge } from '@datagsm/core/shared/ui/badge';
import { Button, buttonVariants } from '@datagsm/core/shared/ui/button';
import { EmptyState } from '@datagsm/core/shared/ui/empty-state';
import { CogIcon, ReloadIcon, SyncIcon } from '@datagsm/core/shared/ui/icon';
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
import { toast } from '@datagsm/core/shared/ui/toast';
import { type QueryClient, useQuery, useQueryClient } from '@tanstack/react-query';

import { harnessRepositoryQueries } from '../api/harnessRepositoryQueries';
import { useIssueHarnessInstallUrl } from '../api/useIssueHarnessInstallUrl';
import { useSyncHarnessRepository } from '../api/useSyncHarnessRepository';
import {
  findLastSyncedAt,
  formatRepositoryUrl,
  formatSyncTime,
  toastApiError,
} from '../lib/format';
import { summarizeReceivedItems } from '../lib/harnessItems';
import { getRepositoryName, isRepositoryAt } from '../lib/repository';
import { useRelatedHelpSection } from '../model/relatedHelpSection';
import type { SelectedRepository } from '../model/selectedRepository';
import type {
  HarnessPullRequestState,
  HarnessRepository,
  HarnessRepositoryDetail,
  SupportedHarnessRepository,
  UnsupportedHarnessRepository,
} from '../model/types';
import { ConfigDialog } from './ConfigDialog';
import { type InfoRow, InfoTable } from './InfoTable';

const TITLE_ID = 'harness-detail-title';

const PULL_REQUEST_STATE_LABELS: Record<HarnessPullRequestState, string> = {
  OPEN: '열림',
  CLOSED: '닫힘',
  MERGED: '병합됨',
};

// 오른쪽 칸 틀. 칸 이름은 저장소 이름이고, 배지(지원 안 함·설치 전·켜짐·꺼짐)는 제목 옆에 붙는다.
const DetailPane = ({
  repo,
  badge,
  footer,
  fill,
  children,
}: {
  repo: string;
  badge?: string;
  footer?: React.ReactNode;
  fill?: boolean;
  children: React.ReactNode;
}) => (
  <Panel
    aria-labelledby={TITLE_ID}
    fill={fill}
    className="bg-glass-fill backdrop-blur-glass"
    header={
      <PanelTitle id={TITLE_ID} adornment={badge && <Badge>{badge}</Badge>}>
        {repo}
      </PanelTitle>
    }
    footer={footer && <div className="flex gap-2 [&>*]:flex-1">{footer}</div>}
  >
    {children}
  </Panel>
);

// Figma "케이스 / AI 하네스 · 설정 불러오는 중"(1101:105621)
const DetailSkeleton = ({ repo }: { repo: string }) => (
  <DetailPane repo={repo}>
    <p role="status" className="sr-only">
      저장소 설정을 불러오는 중입니다.
    </p>
    <div className="flex flex-col gap-4">
      <Skeleton className="h-12" />
      <Skeleton className="h-12" />
      <Skeleton className="h-12" />
      <Skeleton className="h-6 w-50" />
      <Skeleton className="h-40" />
      <Skeleton className="h-6 w-50" />
      <Skeleton className="h-28" />
    </div>
  </DetailPane>
);

// Figma "케이스 / AI 하네스 · 설정 불러오기 실패"(1101:106113)
const DetailFailure = ({
  repo,
  title,
  description,
  onRetry,
}: {
  repo: string;
  title: string;
  description: string;
  onRetry?: () => void;
}) => (
  <DetailPane repo={repo} fill>
    <EmptyState
      title={title}
      description={description}
      action={
        onRetry && (
          <Button variant="secondary" onClick={onRetry}>
            <ReloadIcon />
            다시 시도
          </Button>
        )
      }
    />
  </DetailPane>
);

const baseRows = (repository: HarnessRepository): InfoRow[] => [
  { label: '프로젝트', value: repository.projects.map((project) => project.name).join(', ') },
  { label: '저장소', value: formatRepositoryUrl(repository.url), code: true },
];

// Figma "Flow 33 · 1. 설치 전"(1101:104670). 설치는 GitHub 화면에서 하므로 새 탭으로 열고,
// 돌아와 '설치 확인'을 누르면 목록을 다시 불러와 설치 여부를 반영한다.
const InstallPane = ({ repository }: { repository: SupportedHarnessRepository }) => {
  const { owner, repo } = repository;
  const list = useQuery(harnessRepositoryQueries.list());
  const issueInstallUrl = useIssueHarnessInstallUrl();
  useRelatedHelpSection('install');

  const handleCheck = async () => {
    const result = await list.refetch();

    if (result.error) {
      toastApiError(result.error, '설치 여부를 확인하지 못했습니다');
      return;
    }

    const installed = result.data?.repositories.some(
      (candidate) => candidate.owner === owner && candidate.repo === repo && candidate.installed,
    );

    if (installed) {
      toast('설치를 확인했습니다');
    } else {
      toast.error('GitHub App이 아직 설치되지 않았습니다', {
        description: '저장소 관리자에게 설치를 요청하세요.',
      });
    }
  };

  // 주소를 받은 뒤에 새 창을 열면 팝업 차단에 걸리므로, 누를 때 빈 창을 먼저 열고 주소를 받으면 옮긴다.
  const handleInstall = () => {
    issueInstallUrl.mutate({ owner, repo, popup: window.open('', '_blank') });
  };

  return (
    <DetailPane
      repo={repo}
      badge="설치 전"
      footer={
        <>
          <Button variant="secondary" disabled={list.isFetching} onClick={() => void handleCheck()}>
            <ReloadIcon />
            설치 확인
          </Button>
          <Button disabled={issueInstallUrl.isPending} onClick={handleInstall}>
            GitHub에서 설치
          </Button>
        </>
      }
    >
      <div className="flex flex-col gap-6">
        <Notice>
          GitHub App을 이 저장소에 설치하면 AI 하네스 동기화 PR을 받습니다. 저장소 관리자만 설치할
          수 있습니다.
        </Notice>
        <InfoTable rows={baseRows(repository)} />
      </div>
    </DetailPane>
  );
};

// Figma "케이스 / AI 하네스 · GitHub 저장소가 아님"(1101:106784). 주소는 프로젝트에서 고치므로 콘솔 프로젝트 화면으로 보낸다.
const UnsupportedPane = ({
  repository,
  projectsUrl,
}: {
  repository: UnsupportedHarnessRepository;
  projectsUrl: string;
}) => (
  <DetailPane
    repo={getRepositoryName(repository)}
    badge="지원 안 함"
    footer={
      <Link href={projectsUrl} className={buttonVariants({ variant: 'secondary' })}>
        프로젝트로 이동
      </Link>
    }
  >
    <div className="flex flex-col gap-6">
      <Notice kind="warning">
        GitHub 저장소만 연결할 수 있습니다. 프로젝트에서 저장소 주소를 확인하세요.
      </Notice>
      <InfoTable rows={baseRows(repository)} />
    </div>
  </DetailPane>
);

// 'PR #296을'처럼 번호 뒤 조사를 끝자리 읽는 소리에 맞춘다(2·4·5·9는 모음으로 끝난다).
const objectParticle = (value: number) => ([2, 4, 5, 9].includes(value % 10) ? '를' : '을');

// 409는 동기화가 꺼져 있거나, 받을 항목이 없거나, 열린 동기화 PR이 있거나, 이미 진행 중일 때다.
// 캐시된 상세로는 원인을 알 수 없으므로 서버 문구를 제목으로 쓰고, 상세를 다시 읽어 화면을 최신 상태로 맞춘다.
// 다시 읽은 상세에 열린 동기화 PR이 있을 때만 그 번호를 덧붙인다.
const toastSyncError = async (
  error: unknown,
  queryClient: QueryClient,
  { owner, repo }: SupportedHarnessRepository,
) => {
  if (!(error instanceof ApiError) || error.status !== 409) {
    toastApiError(error, '동기화를 요청하지 못했습니다');
    return;
  }

  const latest = await queryClient
    .fetchQuery({ ...harnessRepositoryQueries.detail(owner, repo), staleTime: 0 })
    .catch(() => null);
  const openPullRequest = latest?.recentSyncPullRequests.find(
    (pullRequest) => pullRequest.state === 'OPEN',
  );

  if (!openPullRequest) {
    toast.error(error.message);
    return;
  }

  const { number } = openPullRequest;
  toast.error(error.message, {
    description: `PR #${number}${objectParticle(number)} 먼저 검토하세요.`,
  });
};

interface InstalledDetailProps {
  repository: SupportedHarnessRepository;
  detail: HarnessRepositoryDetail | null;
  // .harness/sync.yml 형식이 잘못돼 상세를 읽지 못했다(422). 목록의 정보만 보여 주고 설정을 바꾸지 못하게 한다.
  invalidConfig?: boolean;
}

// Figma "AI 하네스 / 저장소 목록·상세"(1101:104523)의 오른쪽 칸과 "Flow 35 · 지금 동기화".
// 지금 동기화는 동기화가 꺼져 있으면 막고, 요청한 실행이 진행 중이면 '동기화 요청됨'으로 바꿔 둔다.
const InstalledDetail = ({ repository, detail, invalidConfig = false }: InstalledDetailProps) => {
  const [configOpen, setConfigOpen] = useState(false);
  const [syncRequested, setSyncRequested] = useState(false);
  const queryClient = useQueryClient();
  const sync = useSyncHarnessRepository(repository.owner, repository.repo);
  useRelatedHelpSection(syncRequested ? 'sync' : null);
  const syncInProgress = detail?.latestSyncRun?.state === 'IN_PROGRESS';
  const enabled = detail?.config.enabled ?? true;
  const lastSyncedAt = detail && findLastSyncedAt(detail.recentSyncPullRequests);
  const receivedItems = detail ? summarizeReceivedItems(detail.items) : [];
  const receivedCount = receivedItems.reduce((sum, row) => sum + row.count, 0);
  const isFirstSync =
    detail !== null && detail.configSource === null && detail.recentSyncPullRequests.length === 0;
  const rows: InfoRow[] = baseRows(repository);

  if (detail) {
    rows.push(
      { label: '기준 브랜치', value: detail.config.baseBranch ?? detail.defaultBranch, code: true },
      {
        label: '받는 방식',
        value: detail.config.groups.length > 0 ? '자동 수신' : '고정 선택',
      },
    );
  }

  if (lastSyncedAt) {
    rows.push({ label: '마지막 동기화', value: formatSyncTime(lastSyncedAt) });
  }

  const handleSync = () => {
    setSyncRequested(true);
    sync.mutate(undefined, {
      onSuccess: () =>
        toast('동기화를 요청했습니다', {
          description: 'GitHub Actions에서 진행 상황을 확인하세요.',
        }),
      onError: (error) => void toastSyncError(error, queryClient, repository),
    });
  };

  return (
    <DetailPane
      repo={repository.repo}
      badge={detail ? (enabled ? '켜짐' : '꺼짐') : undefined}
      footer={
        <>
          <Button variant="secondary" disabled={!detail} onClick={() => setConfigOpen(true)}>
            <CogIcon />
            설정 바꾸기
          </Button>
          <Button
            disabled={(detail !== null && !enabled) || syncInProgress || sync.isPending}
            onClick={handleSync}
          >
            <SyncIcon />
            {syncInProgress ? '동기화 요청됨' : '지금 동기화'}
          </Button>
        </>
      }
    >
      <div className="flex flex-col gap-6">
        {invalidConfig && (
          <Notice kind="warning">
            .harness/sync.yml 형식이 올바르지 않습니다. 파일을 직접 고친 뒤 다시 시도하세요.
          </Notice>
        )}
        {detail && !enabled && <Notice>동기화가 꺼져 있습니다. 설정 바꾸기에서 켜세요.</Notice>}
        {detail && enabled && isFirstSync && (
          <Notice>
            첫 동기화 PR이 곧 열립니다. 기본 항목({detail.config.groups.join(', ')})을 받습니다.
          </Notice>
        )}
        <InfoTable rows={rows} />
        {enabled && receivedItems.length > 0 && (
          <section aria-labelledby="harness-received-title" className="flex flex-col gap-2">
            <h3 id="harness-received-title" className="flex items-center gap-1">
              <span className="text-heading-20 text-foreground">받는 항목</span>{' '}
              <span className="text-label-14 text-foreground-muted">{receivedCount}개</span>
            </h3>
            <Table>
              <TableHead>
                <TableRow>
                  <TableHeaderCell className="w-29">도구</TableHeaderCell>
                  <TableHeaderCell>유형</TableHeaderCell>
                  <TableHeaderCell className="w-21">항목</TableHeaderCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {receivedItems.map(({ tool, kind, count }) => (
                  <TableRow key={`${tool}/${kind}`}>
                    <TableCell>{tool}</TableCell>
                    <TableCell>{kind}</TableCell>
                    <TableCell className="text-foreground-muted">{count}개</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </section>
        )}
        {enabled && detail && detail.recentSyncPullRequests.length > 0 && (
          <section aria-labelledby="harness-sync-prs-title" className="flex flex-col gap-2">
            <h3 id="harness-sync-prs-title" className="text-heading-20 text-foreground">
              최근 동기화 PR
            </h3>
            <Table>
              <TableHead>
                <TableRow>
                  <TableHeaderCell className="w-21">PR</TableHeaderCell>
                  <TableHeaderCell>제목</TableHeaderCell>
                  <TableHeaderCell className="w-25">상태</TableHeaderCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {detail.recentSyncPullRequests.map((pullRequest) => (
                  <TableRow key={pullRequest.number}>
                    <TableCell className="font-mono text-code-12">#{pullRequest.number}</TableCell>
                    <TableCell>
                      <a href={pullRequest.url} className="hover:underline">
                        {pullRequest.title}
                      </a>
                    </TableCell>
                    <TableCell>
                      <Badge>{PULL_REQUEST_STATE_LABELS[pullRequest.state]}</Badge>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </section>
        )}
      </div>
      {detail && configOpen && (
        <ConfigDialog
          onClose={() => setConfigOpen(false)}
          owner={repository.owner}
          repo={repository.repo}
          detail={detail}
          repositoryUrl={repository.url}
        />
      )}
    </DetailPane>
  );
};

const InstalledRepository = ({ repository }: { repository: SupportedHarnessRepository }) => {
  const { data, error, isPending, refetch } = useQuery(
    harnessRepositoryQueries.detail(repository.owner, repository.repo),
  );

  if (isPending) return <DetailSkeleton repo={repository.repo} />;

  if (error instanceof ApiError && error.status === 422) {
    return <InstalledDetail repository={repository} detail={null} invalidConfig />;
  }

  // 다시 불러오기(10초 주기, 창 포커스)가 실패해도 TanStack Query는 data를 남겨 두므로, 받은 상세가 없을 때만 실패 화면을 그린다.
  // 데이터가 있을 때의 일시적 실패로 보고 있던 화면이 바뀌지 않게 한다. 422는 형식 오류라 위에서 먼저 본다.
  if (!data) {
    return (
      <DetailFailure
        repo={repository.repo}
        title="설정을 불러오지 못했습니다"
        description="잠시 뒤 다시 시도하세요."
        onRetry={() => void refetch()}
      />
    );
  }

  return <InstalledDetail repository={repository} detail={data} />;
};

interface RepositoryDetailPanelProps extends SelectedRepository {
  // GitHub 저장소가 아닐 때 '프로젝트로 이동'이 가는 콘솔 프로젝트 경로
  projectsUrl: string;
}

// 고른 저장소의 오른쪽 칸. 설치 여부와 프로젝트 이름은 목록에만 있어 목록을 함께 읽는다(같은 캐시라 다시 요청하지 않는다).
export const RepositoryDetailPanel = ({ owner, repo, projectsUrl }: RepositoryDetailPanelProps) => {
  const list = useQuery(harnessRepositoryQueries.list());
  const repository = list.data?.repositories.find((candidate) =>
    isRepositoryAt(candidate, { owner, repo }),
  );

  if (list.isPending) return <DetailSkeleton repo={repo} />;

  // 목록을 다시 불러오다 실패해도('설치 확인' 등) 받은 목록이 있으면 실패 화면으로 바꾸지 않는다. 실패는 부른 쪽이 토스트로 알린다.
  if (!list.data) {
    return (
      <DetailFailure
        repo={repo}
        title="설정을 불러오지 못했습니다"
        description="잠시 뒤 다시 시도하세요."
        onRetry={() => void list.refetch()}
      />
    );
  }

  if (!repository) {
    return (
      <DetailFailure
        repo={repo}
        title="저장소를 찾을 수 없습니다"
        description="내가 신청했거나 참여한 프로젝트의 저장소만 볼 수 있습니다."
      />
    );
  }

  if (!repository.supported) {
    return <UnsupportedPane repository={repository} projectsUrl={projectsUrl} />;
  }

  return repository.installed ? (
    <InstalledRepository repository={repository} />
  ) : (
    <InstallPane repository={repository} />
  );
};
