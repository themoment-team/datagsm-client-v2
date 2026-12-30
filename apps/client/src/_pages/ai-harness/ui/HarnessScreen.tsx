'use client';

import { useState } from 'react';

import { useHelpCollapsed } from '@datagsm/core/shared/ui/help-panel';
import { PanelLayout } from '@datagsm/core/shared/ui/panel-layout';

import { type HelpSection, RelatedHelpSectionContext } from '../model/relatedHelpSection';
import type { SelectedRepository } from '../model/selectedRepository';
import { HarnessHelpPanel } from './HarnessHelpPanel';
import { RepositoryDetailPanel } from './RepositoryDetailPanel';
import { RepositoryListPanel } from './RepositoryListPanel';

interface HarnessScreenProps {
  selected: SelectedRepository | null;
  docsUrl: string;
  projectsUrl: string;
}

// Figma "AI 하네스": 관련 문서 · 저장소 목록 · 상세. 저장소를 고르기 전에는 관련 문서와 목록 두 칸이다
// ("저장소 목록 (선택 전)", 1821:44909). 관련 문서 칸을 접으면 72로 줄어든다.
// 1440보다 좁은 화면은 접힌 채로 시작한다(useHelpCollapsed).
export const HarnessScreen = ({ selected, docsUrl, projectsUrl }: HarnessScreenProps) => {
  const [helpCollapsed, setHelpCollapsed] = useHelpCollapsed();
  const [helpSection, setHelpSection] = useState<HelpSection | null>(null);
  const layout = selected
    ? helpCollapsed
      ? 'triple-collapsed'
      : 'triple'
    : helpCollapsed
      ? 'half-collapsed'
      : 'half';

  return (
    <PanelLayout layout={layout}>
      <HarnessHelpPanel
        collapsed={helpCollapsed}
        onCollapsedChange={setHelpCollapsed}
        docHref={docsUrl}
        section={helpSection}
      />
      <RelatedHelpSectionContext value={setHelpSection}>
        <RepositoryListPanel selected={selected} projectsUrl={projectsUrl} />
        {selected && (
          <RepositoryDetailPanel
            key={`${selected.owner}/${selected.repo}`}
            {...selected}
            projectsUrl={projectsUrl}
          />
        )}
      </RelatedHelpSectionContext>
    </PanelLayout>
  );
};
