import { Badge } from '@datagsm/core/shared/ui/badge';
import { Button } from '@datagsm/core/shared/ui/button';
import { EmptyState } from '@datagsm/core/shared/ui/empty-state';
import { TrashIcon } from '@datagsm/core/shared/ui/icon';
import { Notice } from '@datagsm/core/shared/ui/notice';
import { Panel, PanelTitle } from '@datagsm/core/shared/ui/panel-layout';
import { ScrollArea } from '@datagsm/core/shared/ui/scroll-area';
import { Skeleton } from '@datagsm/core/shared/ui/skeleton';

import { getApiKeyName, isRenewalPeriodOver, RENEWAL_PERIOD_DAYS } from '../lib/apiKeyDisplay';
import type { ApiKey } from '../model/apiKey';
import { ApiKeyInfoTable } from './ApiKeyInfoTable';
import { ApiKeyStatusBadge } from './ApiKeyStatusBadge';

const TITLE_ID = 'api-key-detail-title';
const PANEL_CLASS = 'bg-glass-fill backdrop-blur-glass';

interface ApiKeyDetailPanelProps {
  // 보여 줄 키. 목록을 받기 전이거나 목록이 비었거나 불러오지 못하면 null이다.
  apiKey: ApiKey | null;
  isLoading: boolean;
  // 다음 쪽이나 새 필터의 목록을 받는 동안, 보이는 이전 목록의 키를 처리하지 못하게 한다.
  disabled: boolean;
  onExtend: (apiKey: ApiKey) => void;
  onDelete: (apiKey: ApiKey) => void;
}

// Figma "Pane/API 키 상세"(1089:53188). '발급한 계정'과 '권한 범위 수정'은 서버 API가 없어 아직 두지 않는다(이슈 #107).
// 보여 줄 키가 없어도 칸은 남긴다. 필터에 따라 칸이 사라졌다 나타나면 목록 폭이 계속 바뀐다.
export const ApiKeyDetailPanel = ({
  apiKey,
  isLoading,
  disabled,
  onExtend,
  onDelete,
}: ApiKeyDetailPanelProps) => {
  if (!apiKey) {
    return (
      <Panel
        aria-labelledby={TITLE_ID}
        className={PANEL_CLASS}
        fill
        header={<PanelTitle id={TITLE_ID}>API 키 상세</PanelTitle>}
      >
        {/* 불러오는 중이라는 안내는 목록 칸의 ListTable이 맡는다. */}
        {isLoading ? (
          <Skeleton className="h-46" />
        ) : (
          <EmptyState title="보여 줄 API 키가 없습니다" />
        )}
      </Panel>
    );
  }

  const name = getApiKeyName(apiKey);
  const isExtendBlocked = isRenewalPeriodOver(apiKey);

  return (
    <Panel
      aria-labelledby={TITLE_ID}
      className={PANEL_CLASS}
      header={
        <PanelTitle id={TITLE_ID} adornment={<ApiKeyStatusBadge apiKey={apiKey} />}>
          {/* 설명은 500자까지라 다 펼치면 고정된 머리가 칸을 채운다. */}
          <span title={name} className="line-clamp-3 wrap-anywhere">
            {name}
          </span>
        </PanelTitle>
      }
      footer={
        <div className="flex gap-2 [&>*]:flex-1">
          <Button variant="secondary" disabled={disabled} onClick={() => onDelete(apiKey)}>
            <TrashIcon />
            삭제
          </Button>
          <Button disabled={disabled || isExtendBlocked} onClick={() => onExtend(apiKey)}>
            기한 연장
          </Button>
        </div>
      }
    >
      <div className="flex flex-col gap-6">
        <ApiKeyInfoTable apiKey={apiKey} />
        {isExtendBlocked && (
          <Notice>
            갱신 기간(만료 뒤 {RENEWAL_PERIOD_DAYS}일)이 지나 기한을 연장할 수 없습니다.
          </Notice>
        )}
        <section aria-labelledby="api-key-scopes-title" className="flex flex-col gap-2">
          <h3 id="api-key-scopes-title" className="text-heading-20 text-foreground">
            권한 범위
          </h3>
          <ScrollArea className="max-h-70">
            <ul className="flex flex-wrap gap-2">
              {apiKey.scopes.map((scope) => (
                <li key={scope} className="flex">
                  <Badge variant="code">{scope}</Badge>
                </li>
              ))}
            </ul>
          </ScrollArea>
        </section>
      </div>
    </Panel>
  );
};
