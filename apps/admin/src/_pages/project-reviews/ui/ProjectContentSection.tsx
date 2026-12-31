import { useId } from 'react';

import { cn } from '@datagsm/core/shared/lib';
import { Badge } from '@datagsm/core/shared/ui/badge';
import { ScrollArea } from '@datagsm/core/shared/ui/scroll-area';
import { Skeleton } from '@datagsm/core/shared/ui/skeleton';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeaderCell,
  TableRow,
} from '@datagsm/core/shared/ui/table';

import { MAJOR_LABEL, PROJECT_CATEGORY_LABEL, PROJECT_STATUS_LABEL } from '../config/labels';
import type { ProjectContent, ProjectStatus, Student } from '../model/types';

// 상세 칸의 절 하나. count는 제목 옆에 흐리게 붙는 개수다(예: 3개, 2명).
export const DetailSection = ({
  title,
  count,
  children,
}: {
  title: string;
  count?: string;
  children: React.ReactNode;
}) => {
  const id = useId();

  return (
    <section aria-labelledby={id} className="flex flex-col gap-2">
      <div className="flex items-center gap-1">
        <h3 id={id} className="text-heading-20 text-foreground">
          {title}
        </h3>
        {count && <span className="text-label-14 text-foreground-muted">{count}</span>}
      </div>
      {children}
    </section>
  );
};

// '항목 · 내용' 표. 항목 수가 정해져 있어 스크롤 없이 모두 펼친다.
export const InfoTable = ({ children }: { children: React.ReactNode }) => (
  <Table>
    <TableHead>
      <TableRow>
        <TableHeaderCell className="w-35">항목</TableHeaderCell>
        <TableHeaderCell>내용</TableHeaderCell>
      </TableRow>
    </TableHead>
    <TableBody>{children}</TableBody>
  </Table>
);

export const InfoRow = ({ label, children }: { label: string; children: React.ReactNode }) => (
  <TableRow>
    <TableCell className="text-foreground-muted">{label}</TableCell>
    <TableCell>{children}</TableCell>
  </TableRow>
);

export const EmptyValue = () => <span className="text-foreground-muted">입력하지 않음</span>;

const EmptySectionValue = () => (
  <p className="text-body-16-regular text-foreground-muted">입력하지 않음</p>
);

const toHttpUrl = (value: string) => {
  try {
    const url = new URL(value);
    return url.protocol === 'https:' || url.protocol === 'http:' ? url.href : null;
  } catch {
    return null;
  }
};

// 학생이 적은 주소다. 서버가 형식을 검사하지 않으므로 http(s)일 때만 링크로 만든다(javascript: 주소 방지).
const ExternalUrl = ({ value }: { value: string }) => {
  const href = toHttpUrl(value);
  const className = 'font-mono text-code-12 break-all text-foreground';

  return href ? (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={cn(
        className,
        'underline decoration-from-font [text-underline-position:from-font]',
      )}
    >
      {value}
    </a>
  ) : (
    <span className={className}>{value}</span>
  );
};

// 늘어나는 목록이라 머리줄(40) 아래 본문을 높이 280까지만 보여 주고 스크롤한다(AGENTS.md 표 스크롤).
// 표 하나로 두고 머리줄을 위에 붙여, 보조기기가 칸과 머리줄을 이어 읽게 한다.
const ParticipantTable = ({ participants }: { participants: Student[] }) => (
  <ScrollArea className="max-h-80 overflow-clip rounded" label="참여자 목록">
    <Table>
      <TableHead className="sticky top-0">
        <TableRow>
          <TableHeaderCell className="w-21">학번</TableHeaderCell>
          <TableHeaderCell>이름</TableHeaderCell>
          <TableHeaderCell className="w-39">학과</TableHeaderCell>
        </TableRow>
      </TableHead>
      <TableBody>
        {participants.map(({ id, name, studentNumber, major }) => (
          <TableRow key={id}>
            <TableCell>{studentNumber ?? <EmptyValue />}</TableCell>
            <TableCell>{name}</TableCell>
            <TableCell className="text-foreground-muted">
              {major ? MAJOR_LABEL[major] : <EmptyValue />}
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  </ScrollArea>
);

interface ProjectContentSectionProps {
  title: string;
  content: ProjectContent;
  // 신청에는 운영 상태가 없어 등록된 프로젝트의 값을 받는다. 없으면 줄을 그리지 않는다.
  status?: ProjectStatus | 'loading';
  endYear?: number | null;
}

// 신청 내용이나 등록된 프로젝트의 내용. 첫 절(표) 다음에 설명, 저장소, 기술 스택, 참여자 절이 온다.
// Figma의 큰 프로젝트 이미지는 서버에 값이 없어 그리지 않는다. 아이콘은 칸 제목 앞에만 보여 준다.
export const ProjectContentSection = ({
  title,
  content,
  status,
  endYear,
}: ProjectContentSectionProps) => {
  const { description, startYear, categories, club, deploymentUrl } = content;
  const { repositories, techStacks, participants } = content;

  return (
    <>
      <DetailSection title={title}>
        <InfoTable>
          {status && (
            <InfoRow label="운영 상태">
              {status === 'loading' ? (
                <Skeleton className="h-4 w-12" />
              ) : (
                <Badge>{PROJECT_STATUS_LABEL[status]}</Badge>
              )}
            </InfoRow>
          )}
          <InfoRow label="시작 연도">{startYear}</InfoRow>
          {/* 운영 중인 프로젝트는 종료 연도가 없는 것이 맞으므로 줄을 그리지 않는다. */}
          {(status === 'ENDED' || typeof endYear === 'number') && (
            <InfoRow label="종료 연도">{endYear ?? <EmptyValue />}</InfoRow>
          )}
          <InfoRow label="카테고리">
            {categories.length > 0 ? (
              <span className="flex flex-wrap gap-1 py-2">
                {categories.map((category) => (
                  <Badge key={category}>{PROJECT_CATEGORY_LABEL[category]}</Badge>
                ))}
              </span>
            ) : (
              <EmptyValue />
            )}
          </InfoRow>
          <InfoRow label="동아리">{club?.name ?? '무소속'}</InfoRow>
          <InfoRow label="사이트 주소">
            {deploymentUrl ? <ExternalUrl value={deploymentUrl} /> : <EmptyValue />}
          </InfoRow>
        </InfoTable>
      </DetailSection>
      <DetailSection title="설명">
        {description ? (
          <p className="text-body-16-regular wrap-break-word whitespace-pre-line text-foreground">
            {description}
          </p>
        ) : (
          <EmptySectionValue />
        )}
      </DetailSection>
      <DetailSection
        title="저장소"
        count={repositories.length > 0 ? `${repositories.length}개` : undefined}
      >
        {repositories.length > 0 ? (
          <ScrollArea className="max-h-70" label="저장소 목록">
            <ul className="flex flex-col gap-2">
              {repositories.map((repository) => (
                <li key={repository} className="flex">
                  <ExternalUrl value={repository} />
                </li>
              ))}
            </ul>
          </ScrollArea>
        ) : (
          <EmptySectionValue />
        )}
      </DetailSection>
      <DetailSection
        title="기술 스택"
        count={techStacks.length > 0 ? `${techStacks.length}개` : undefined}
      >
        {techStacks.length > 0 ? (
          <ul className="flex flex-wrap gap-2">
            {techStacks.map((techStack) => (
              <li key={techStack} className="flex max-w-full">
                <Badge variant="code" className="break-all whitespace-normal">
                  {techStack}
                </Badge>
              </li>
            ))}
          </ul>
        ) : (
          <EmptySectionValue />
        )}
      </DetailSection>
      <DetailSection
        title="참여자"
        count={participants.length > 0 ? `${participants.length}명` : undefined}
      >
        {participants.length > 0 ? (
          <ParticipantTable participants={participants} />
        ) : (
          <EmptySectionValue />
        )}
      </DetailSection>
    </>
  );
};
