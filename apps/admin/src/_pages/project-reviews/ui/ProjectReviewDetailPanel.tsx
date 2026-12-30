'use client';

import { useState } from 'react';

import { Badge } from '@datagsm/core/shared/ui/badge';
import { Button } from '@datagsm/core/shared/ui/button';
import { EmptyState } from '@datagsm/core/shared/ui/empty-state';
import { CheckIcon, ReloadIcon } from '@datagsm/core/shared/ui/icon';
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

import { projectReviewQueries } from '../api/projectReviewQueries';
import { useReviewName } from '../api/useReviewName';
import { MAJOR_LABEL, REQUEST_STATUS_LABEL, REVIEW_KIND_LABEL } from '../config/labels';
import { diffProject } from '../lib/diffProject';
import { formatReviewDateTime, getReviewKind } from '../lib/formatReview';
import type {
  Project,
  ProjectDeletionRequest,
  ProjectEditRequest,
  ProjectReview,
  ReviewTarget,
  Student,
} from '../model/types';
import {
  DetailSection,
  EmptyValue,
  InfoRow,
  InfoTable,
  ProjectContentSection,
} from './ProjectContentSection';
import { ProjectIcon } from './ProjectIcon';

const TITLE_ID = 'project-review-detail-title';
const PANEL_LABEL = '신청 상세';
const PANEL_CLASS_NAME = 'bg-glass-fill backdrop-blur-glass';

// Figma "관리자 / 프로젝트 심사 · 불러오는 중"(1089:72159)의 오른쪽 칸. 목록을 불러오는 동안에는 화면이 직접 그린다.
export const ProjectReviewDetailSkeleton = () => (
  <Panel aria-label={PANEL_LABEL} className={PANEL_CLASS_NAME}>
    <p role="status" className="sr-only">
      신청 상세를 불러오는 중입니다.
    </p>
    <div className="flex flex-col gap-4">
      <Skeleton className="h-10 w-60" />
      <Skeleton className="h-12" />
      <Skeleton className="h-12" />
      <Skeleton className="h-12" />
      <Skeleton className="h-6 w-50" />
      <Skeleton className="h-72" />
    </div>
  </Panel>
);

// 등록된 프로젝트를 보여 줄 수 없을 때 그 자리에 두는 안내. 다시 불러 볼 수 있을 때만 버튼이 있다.
const ProjectUnavailable = ({
  children,
  onRetry,
}: {
  children: React.ReactNode;
  onRetry?: () => void;
}) => (
  <div className="flex min-h-12 items-center justify-between gap-2 rounded border border-line py-1.5 pr-1.5 pl-4">
    <p className="text-label-14 text-foreground-muted">{children}</p>
    {onRetry && (
      <Button variant="ghost" onClick={onRetry}>
        <ReloadIcon />
        다시 시도
      </Button>
    )}
  </div>
);

const ProjectSkeleton = () => (
  <>
    <p role="status" className="sr-only">
      지금 프로젝트를 불러오는 중입니다.
    </p>
    <Skeleton className="h-40" />
  </>
);

// undefined: 불러오는 중, null: 찾지 못함, 'error': 불러오지 못함
type Requester = Student | null | undefined | 'error';

const RequesterRows = ({ requester }: { requester: Requester }) => {
  if (requester === undefined) {
    return (
      <>
        <InfoRow label="신청자">
          <span role="status" className="sr-only">
            신청자를 불러오는 중입니다.
          </span>
          <Skeleton className="h-4 w-30" />
        </InfoRow>
        <InfoRow label="이메일">
          <Skeleton className="h-4 w-40" />
        </InfoRow>
      </>
    );
  }

  if (requester === null || requester === 'error') {
    return (
      <InfoRow label="신청자">
        <span className="text-foreground-muted">
          {requester === null ? '신청자를 찾지 못했습니다' : '신청자를 불러오지 못했습니다'}
        </span>
      </InfoRow>
    );
  }

  const { name, email, major, studentNumber } = requester;
  const affiliation = [major && MAJOR_LABEL[major], studentNumber]
    .filter((value) => value !== null)
    .join(' · ');

  return (
    <>
      <InfoRow label="신청자">
        <span className="flex flex-col gap-0.5">
          {name}
          {affiliation && (
            <span className="text-caption-12 text-foreground-muted">{affiliation}</span>
          )}
        </span>
      </InfoRow>
      <InfoRow label="이메일">
        <span className="font-mono text-code-12">{email}</span>
      </InfoRow>
    </>
  );
};

interface ProjectQuery {
  data: Project | null | undefined;
  isPending: boolean;
  onRetry: () => void;
}

// 지금 등록된 프로젝트와 신청 내용을 견준다.
const ChangeSection = ({
  request,
  project,
}: {
  request: ProjectEditRequest;
  project: ProjectQuery;
}) => {
  if (!project.data) {
    return (
      <DetailSection title="바뀐 항목">
        {project.isPending && <ProjectSkeleton />}
        {project.data === null && (
          <ProjectUnavailable>
            지금 프로젝트를 찾지 못해 바뀐 항목을 비교할 수 없습니다.
          </ProjectUnavailable>
        )}
        {project.data === undefined && !project.isPending && (
          <ProjectUnavailable onRetry={project.onRetry}>
            지금 프로젝트를 불러오지 못해 바뀐 항목을 비교할 수 없습니다.
          </ProjectUnavailable>
        )}
      </DetailSection>
    );
  }

  const changes = diffProject(project.data, request);

  return (
    <DetailSection title="바뀐 항목" count={`${changes.length}개`}>
      {changes.length > 0 ? (
        <Table>
          <TableHead>
            <TableRow>
              <TableHeaderCell className="w-29">항목</TableHeaderCell>
              <TableHeaderCell>지금</TableHeaderCell>
              <TableHeaderCell>바꿀 내용</TableHeaderCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {changes.map(({ label, before, after }) => (
              <TableRow key={label}>
                <TableCell className="py-3 text-foreground-muted">{label}</TableCell>
                <TableCell className="py-3 whitespace-pre-line text-foreground-muted">
                  {before ?? <EmptyValue />}
                </TableCell>
                <TableCell className="py-3 whitespace-pre-line">
                  {after ?? <EmptyValue />}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      ) : (
        <p className="text-body-16-regular text-foreground-muted">바뀐 항목이 없습니다.</p>
      )}
    </DetailSection>
  );
};

const EditContent = ({
  request,
  project,
}: {
  request: ProjectEditRequest;
  project: ProjectQuery;
}) => {
  if (request.originalProjectId === null) {
    return <ProjectContentSection title="신청 내용" content={request} />;
  }

  return (
    <>
      {/* 승인하면 지금 프로젝트가 이미 신청 내용으로 바뀌어 있어 비교하지 않는다. */}
      {request.requestStatus !== 'ACCEPTED' && (
        <ChangeSection request={request} project={project} />
      )}
      <ProjectContentSection
        title="바꾼 뒤 내용"
        content={request}
        status={project.isPending ? 'loading' : project.data?.status}
        endYear={project.data?.endYear}
      />
    </>
  );
};

const DeletionContent = ({
  request,
  project,
}: {
  request: ProjectDeletionRequest;
  project: ProjectQuery;
}) => {
  // 승인된 삭제는 보여 줄 프로젝트가 없다.
  if (request.requestStatus === 'ACCEPTED') return null;

  if (project.data) {
    return (
      <ProjectContentSection
        title="지금 공개된 내용"
        content={project.data}
        status={project.data.status}
        endYear={project.data.endYear}
      />
    );
  }

  return (
    <DetailSection title="지금 공개된 내용">
      {project.isPending && <ProjectSkeleton />}
      {project.data === null && (
        <ProjectUnavailable>
          프로젝트를 찾지 못했습니다. 이미 삭제됐을 수 있습니다.
        </ProjectUnavailable>
      )}
      {project.data === undefined && !project.isPending && (
        <ProjectUnavailable onRetry={project.onRetry}>
          지금 공개된 내용을 불러오지 못했습니다.
        </ProjectUnavailable>
      )}
    </DetailSection>
  );
};

// 신청에 딸린 프로젝트 ID. 신규 신청과 승인된 삭제는 불러올 프로젝트가 없어 null이다.
const getProjectId = ({ group, request }: ProjectReview) => {
  if (group === 'edit') return request.originalProjectId;
  return request.requestStatus === 'ACCEPTED' ? null : request.projectId;
};

interface ReviewDetailProps {
  review: ProjectReview;
  onAccept: (review: ProjectReview) => void;
  onReject: (review: ProjectReview) => void;
}

const ReviewDetail = ({ review, onAccept, onReject }: ReviewDetailProps) => {
  const { group, request } = review;
  const { requestStatus, rejectReason, requestedAt, processedAt } = request;
  const isDeletion = group === 'deletion';
  const isPending = requestStatus === 'PENDING';
  const isRejected = requestStatus === 'REJECTED';

  // 다른 탭에 다녀오면 상세를 자동으로 다시 받는다. 그 사이 학생이 다시 신청했으면 내용이 저절로 바뀌므로 알린다.
  const [firstRequestedAt] = useState(requestedAt);
  const isChanged = isPending && requestedAt !== firstRequestedAt;

  const { name, previousName } = useReviewName(review);
  const projectId = getProjectId(review);
  const projectQuery = useQuery({
    ...projectReviewQueries.project(projectId ?? 0),
    enabled: projectId !== null,
  });
  const requesterQuery = useQuery({
    ...projectReviewQueries.requester(isDeletion ? request.requestedById : 0),
    enabled: isDeletion,
  });

  const project: ProjectQuery = {
    data: projectQuery.data,
    isPending: projectQuery.isPending,
    onRetry: () => void projectQuery.refetch(),
  };
  // 다시 불러오다 실패해도 받은 값이 있으면 그대로 보여 준다.
  const fetchedRequester: Requester =
    requesterQuery.data === undefined && requesterQuery.isError ? 'error' : requesterQuery.data;
  // 삭제 신청 응답에는 아이콘이 없어 등록된 프로젝트의 아이콘을 쓴다.
  const iconUrl = isDeletion ? (projectQuery.data?.iconUrl ?? null) : request.iconUrl;

  return (
    <Panel
      aria-labelledby={TITLE_ID}
      className={PANEL_CLASS_NAME}
      header={
        <PanelTitle
          id={TITLE_ID}
          adornment={
            <>
              <Badge>{REVIEW_KIND_LABEL[getReviewKind(review)]}</Badge>
              <Badge variant={isRejected ? 'error' : 'neutral'}>
                {REQUEST_STATUS_LABEL[requestStatus]}
              </Badge>
            </>
          }
        >
          <span className="flex items-center gap-2">
            <ProjectIcon iconUrl={iconUrl} />
            <span className="min-w-0 wrap-anywhere">{name}</span>
          </span>
        </PanelTitle>
      }
      footer={
        isPending && (
          <div className="flex gap-2 [&>*]:flex-1">
            <Button variant="secondary" onClick={() => onReject(review)}>
              거절
            </Button>
            <Button onClick={() => onAccept(review)}>
              <CheckIcon />
              {isDeletion ? '삭제 승인' : '승인'}
            </Button>
          </div>
        )
      }
    >
      <div className="flex flex-col gap-6">
        {isChanged && (
          <Notice role="status">
            보는 동안 학생이 다시 신청해 내용이 바뀌었습니다. 새 내용을 확인한 뒤 처리하세요.
          </Notice>
        )}
        {isDeletion && isPending && (
          <Notice kind="warning">
            승인하면 공개 목록과 OpenAPI에서 빠집니다. 신청 이력도 함께 정리됩니다.
          </Notice>
        )}
        {isRejected && (
          <Notice kind="warning" className="whitespace-pre-line">
            {rejectReason ? `거절 사유: ${rejectReason}` : '거절 사유가 남아 있지 않습니다.'}
          </Notice>
        )}
        <InfoTable>
          <RequesterRows requester={isDeletion ? fetchedRequester : request.requestedBy} />
          {previousName !== null && <InfoRow label="신청할 때 이름">{previousName}</InfoRow>}
          <InfoRow label="신청일">{formatReviewDateTime(requestedAt)}</InfoRow>
          {processedAt && <InfoRow label="처리일">{formatReviewDateTime(processedAt)}</InfoRow>}
        </InfoTable>
        {isDeletion ? (
          <DeletionContent request={request} project={project} />
        ) : (
          <EditContent request={request} project={project} />
        )}
      </div>
    </Panel>
  );
};

interface ProjectReviewDetailPanelProps {
  target: ReviewTarget;
  onAccept: (review: ProjectReview) => void;
  onReject: (review: ProjectReview) => void;
}

// Figma "관리자 / 프로젝트 심사"의 오른쪽 칸: 신규 1089:65479, 수정 1089:66897, 삭제 1089:68347,
// 승인 1089:75016, 거절 1089:75482, 빈 항목 1089:76215. 승인 확인 창과 거절 창은 화면이 띄운다.
export const ProjectReviewDetailPanel = ({
  target,
  onAccept,
  onReject,
}: ProjectReviewDetailPanelProps) => {
  const { data: review, isPending, refetch } = useQuery(projectReviewQueries.detail(target));

  if (isPending) return <ProjectReviewDetailSkeleton />;

  // 다시 불러오다 실패해도 받은 상세가 있으면 그대로 보여 준다.
  if (!review) {
    return (
      <Panel aria-label={PANEL_LABEL} fill className={PANEL_CLASS_NAME}>
        <EmptyState
          title="신청 상세를 불러오지 못했습니다"
          description="잠시 뒤 다시 시도하세요."
          action={
            <Button variant="secondary" onClick={() => void refetch()}>
              <ReloadIcon />
              다시 시도
            </Button>
          }
        />
      </Panel>
    );
  }

  return <ReviewDetail review={review} onAccept={onAccept} onReject={onReject} />;
};
