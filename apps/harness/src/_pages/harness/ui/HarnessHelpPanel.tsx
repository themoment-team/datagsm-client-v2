'use client';

import { useEffect, useRef, useState } from 'react';

import { cn } from '@datagsm/core/shared/lib';
import { Badge } from '@datagsm/core/shared/ui/badge';
import { HelpPanel } from '@datagsm/core/shared/ui/help-panel';
import { ChevronRightIcon } from '@datagsm/core/shared/ui/icon';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeaderCell,
  TableRow,
} from '@datagsm/core/shared/ui/table';

import type { HelpSection } from '../model/relatedHelpSection';

const SYNC_TOOLS = [
  ['Claude', 'Skills · Agents · Hooks · Settings'],
  ['Codex', 'Skills · Agents · Hooks · Config'],
  ['Gemini', 'Settings'],
  ['Next.js', 'FSD'],
] as const;

const ERRORS = [
  ['sync.yml 형식 오류', '.harness/sync.yml을 직접 고친 뒤 다시 시도하세요'],
  ['기준 브랜치 없음', 'base_branch 값을 확인하세요'],
  ['빈 저장소', '첫 커밋을 만든 뒤 다시 시도하세요'],
  ['열린 동기화 PR', '그 PR을 먼저 검토하세요'],
] as const;

interface DocSectionProps {
  title: string;
  // 지금 화면과 관련된 절. Figma처럼 row-selected 바탕으로 강조하고 칸을 그 절까지 내린다.
  active: boolean;
  children: React.ReactNode;
}

const DocSection = ({ title, active, children }: DocSectionProps) => {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    if (active) ref.current?.scrollIntoView({ block: 'start', inline: 'nearest' });
  }, [active]);

  return (
    <section
      ref={ref}
      className={cn('flex flex-col gap-2', active && 'rounded bg-row-selected px-3 py-2')}
    >
      <h3 className="text-heading-20 text-foreground">{title}</h3>
      {children}
    </section>
  );
};

// Figma "Doc/AI 하네스"(1039:28900) 본문이다. 문서 사이트에 AI 하네스 문서가 생기면 그 문서를 함께 쓰도록 옮긴다.
const HarnessHelpDoc = ({ section }: { section: HelpSection | null }) => (
  <>
    <div className="flex flex-col gap-2">
      <nav aria-label="문서 경로">
        <ol className="flex items-center gap-1 text-label-14 text-foreground-muted">
          <li>문서</li>
          <li aria-hidden="true">
            <ChevronRightIcon />
          </li>
          <li>프로젝트</li>
          <li aria-hidden="true">
            <ChevronRightIcon />
          </li>
          <li aria-current="page" className="text-foreground">
            AI 하네스
          </li>
        </ol>
      </nav>
      <h2 className="text-title-24 text-foreground">AI 하네스</h2>
    </div>
    <div className="flex flex-col gap-6">
      <p className="text-body-16-regular text-foreground">
        AI 하네스는 Claude·Codex·Gemini 설정(스킬, 에이전트, 훅)을 프로젝트 저장소에 PR로 나눠
        줍니다. DataGSM에 등록하고 승인된 프로젝트의 GitHub 저장소만 연결합니다.
      </p>
      <DocSection title="설치" active={section === 'install'}>
        <p className="text-body-16-regular text-foreground-muted">
          AI 하네스 화면에서 저장소를 고르고 GitHub에서 설치를 누르세요. GitHub App은 저장소
          관리자만 설치할 수 있습니다. 설치하면 기본 항목(claude, codex, gemini)으로 첫 동기화 PR이
          열립니다.
        </p>
      </DocSection>
      <DocSection title="동기화 항목" active={section === 'items'}>
        <p className="text-body-16-regular text-foreground-muted">
          항목은 도구와 유형으로 나뉩니다. Skills와 Agents는 다시 Frontend, Backend, 공통으로
          나뉩니다. 자동 수신이면 고른 도구의 새 항목을 자동으로 받고, 고정 선택이면 고른 항목만
          받습니다.
        </p>
        <Table>
          <TableHead>
            <TableRow>
              <TableHeaderCell className="w-29">도구</TableHeaderCell>
              <TableHeaderCell>유형</TableHeaderCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {SYNC_TOOLS.map(([tool, kinds]) => (
              <TableRow key={tool}>
                <TableCell>{tool}</TableCell>
                <TableCell>{kinds}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </DocSection>
      <DocSection title="설정 PR" active={section === 'config-pr'}>
        <p className="text-body-16-regular text-foreground-muted">
          설정을 바꾸면 .harness/sync.yml을 고치는 PR이 열립니다. PR을 병합해야 설정이 바뀝니다.
        </p>
        <div className="flex gap-2">
          <Badge variant="code">.harness/sync.yml</Badge>
        </div>
      </DocSection>
      <DocSection title="지금 동기화" active={section === 'sync'}>
        <p className="text-body-16-regular text-foreground-muted">
          설정 PR을 병합한 뒤 지금 동기화를 누르면 이 저장소만 바로 동기화합니다. 동기화가 꺼져
          있거나 열린 동기화 PR이 있으면 요청할 수 없습니다.
        </p>
      </DocSection>
      <DocSection title="오류" active={false}>
        <Table>
          <TableHead>
            <TableRow>
              <TableHeaderCell className="w-45">상황</TableHeaderCell>
              <TableHeaderCell>할 일</TableHeaderCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {ERRORS.map(([situation, action]) => (
              <TableRow key={situation}>
                <TableCell>{situation}</TableCell>
                <TableCell>{action}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </DocSection>
    </div>
  </>
);

interface HarnessHelpPanelProps {
  collapsed: boolean;
  onCollapsedChange: (collapsed: boolean) => void;
  docHref: string;
  // 지금 화면과 관련된 절. 연동이 켜져 있을 때만 강조한다.
  section: HelpSection | null;
}

// 관련 문서 칸. 문서 검색은 결과를 보여 줄 문서 데이터가 아직 없어 입력값만 들고,
// 칸 안에서 검색을 시작하면 연동을 끄고 제목을 누르면 다시 켠다(WF/Help title).
export const HarnessHelpPanel = ({
  collapsed,
  onCollapsedChange,
  docHref,
  section,
}: HarnessHelpPanelProps) => {
  const [search, setSearch] = useState('');
  const [synced, setSynced] = useState(true);

  const handleSearchChange = (value: string) => {
    setSearch(value);
    setSynced(false);
  };

  const handleSync = () => {
    setSearch('');
    setSynced(true);
  };

  return (
    <HelpPanel
      collapsed={collapsed}
      onCollapsedChange={onCollapsedChange}
      synced={synced}
      onSync={handleSync}
      searchValue={search}
      onSearchChange={handleSearchChange}
      docHref={docHref}
    >
      <HarnessHelpDoc section={synced ? section : null} />
    </HelpPanel>
  );
};
