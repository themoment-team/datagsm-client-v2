'use client';

import { useState } from 'react';

import { Button } from '@datagsm/core/shared/ui/button';
import { CheckboxOption } from '@datagsm/core/shared/ui/checkbox-option';
import { CopyValue } from '@datagsm/core/shared/ui/copy-value';
import { Dialog } from '@datagsm/core/shared/ui/dialog';
import { CopyIcon } from '@datagsm/core/shared/ui/icon';
import { Notice } from '@datagsm/core/shared/ui/notice';
import { SwitchField } from '@datagsm/core/shared/ui/switch-field';
import { TextButton } from '@datagsm/core/shared/ui/text-button';
import { toast } from '@datagsm/core/shared/ui/toast';
import { zodResolver } from '@hookform/resolvers/zod';
import { useController, useForm } from 'react-hook-form';

import { useCreateHarnessConfigPullRequest } from '../api/useCreateHarnessConfigPullRequest';
import { usePreviewHarnessConfig } from '../api/usePreviewHarnessConfig';
import { formatRepositoryUrl, toastApiError } from '../lib/format';
import { getHarnessGroups, toggleHarnessGroup } from '../lib/harnessItems';
import {
  type HarnessConfigFormValues,
  type HarnessConfigRequest,
  HarnessConfigSchema,
} from '../model/harnessConfigSchema';
import { useRelatedHelpSection } from '../model/relatedHelpSection';
import type { HarnessPullRequest, HarnessRepositoryDetail } from '../model/types';
import { ConfigDiff } from './ConfigDiff';
import { InfoTable } from './InfoTable';
import { ItemPicker } from './ItemPicker';

const FORM_ID = 'harness-config-form';

type Step = 'pick' | 'preview' | 'done';

interface ConfigDialogProps {
  open: boolean;
  onClose: () => void;
  detail: HarnessRepositoryDetail;
  repositoryUrl: string;
}

const toDefaultValues = (detail: HarnessRepositoryDetail): HarnessConfigFormValues => ({
  enabled: detail.config.enabled,
  selectedItemIds: detail.items.filter((item) => item.selected).map((item) => item.id),
  groups: detail.config.groups,
});

const sameGroups = (a: string[], b: string[]) =>
  a.length === b.length && a.every((group) => b.includes(group));

// groups는 바꿨을 때만 보낸다. 기본 그룹을 따르는 저장소에 같은 값을 적어 넣으면 바뀐 게 없는데도 설정이 달라지기 때문이다.
const toRequest = (
  { enabled, selectedItemIds, groups }: HarnessConfigFormValues,
  detail: HarnessRepositoryDetail,
): HarnessConfigRequest =>
  sameGroups(groups, detail.config.groups)
    ? { enabled, selectedItemIds }
    : { enabled, selectedItemIds, groups };

// Figma "Flow 34"의 오른쪽 카드. 항목 고르기(1/3) → 변경 미리보기(2/3) → 설정 PR 완료 알림(3/3).
// 미리보기한 선택 그대로(preview.variables) 설정 PR을 만든다. 사용자가 확인하지 않은 변경이 PR로 나가지 않게 하려는 것이다.
// 자동 수신(groups가 있음)이면 1단계에 '자동으로 받을 도구'와 '고정 선택으로 바꾸기'를 둔다(Figma "Flow 34 · 2").
// 고정 선택이면 항목만 고른다("케이스 / 고정 선택으로 바꾼 뒤"). 도구를 모두 빼도 고정 선택이 된다(서버와 같은 규칙).
export const ConfigDialog = ({ open, onClose, detail, repositoryUrl }: ConfigDialogProps) => {
  const { owner, repo } = detail;
  const [step, setStep] = useState<Step>('pick');
  const [createdPullRequest, setCreatedPullRequest] = useState<HarnessPullRequest | null>(null);
  const { register, control, handleSubmit, reset } = useForm({
    resolver: zodResolver(HarnessConfigSchema),
    defaultValues: toDefaultValues(detail),
  });
  const { field: selectedItemIds } = useController({ control, name: 'selectedItemIds' });
  const { field: groups } = useController({ control, name: 'groups' });
  const groupOptions = getHarnessGroups(detail.items);
  const preview = usePreviewHarnessConfig(owner, repo);
  const create = useCreateHarnessConfigPullRequest(owner, repo);
  useRelatedHelpSection(open ? (step === 'pick' ? 'items' : 'config-pr') : null);
  const changedCount = preview.data
    ? preview.data.addedItemIds.length +
      preview.data.removedItemIds.length +
      preview.data.removedStaleOverrideIds.length
    : 0;

  // 닫으면 처음 단계와 지금 설정으로 되돌린다. 다시 열 때 지난 선택이 남지 않게 한다.
  const handleClose = () => {
    onClose();
    setStep('pick');
    setCreatedPullRequest(null);
    reset(toDefaultValues(detail));
    preview.reset();
  };

  const handleGroupChange = (group: string, checked: boolean) => {
    const next = toggleHarnessGroup(
      detail.items,
      selectedItemIds.value,
      groups.value,
      group,
      checked,
    );
    groups.onChange(next.groups);
    selectedItemIds.onChange(next.selectedIds);
  };

  const handleNext = (values: HarnessConfigFormValues) => {
    preview.mutate(toRequest(values, detail), {
      onSuccess: () => setStep('preview'),
      onError: (error) => toastApiError(error, '변경 내용을 계산하지 못했습니다.'),
    });
  };

  const handleCreate = () => {
    if (!preview.variables) return;

    create.mutate(preview.variables, {
      onSuccess: (pullRequest) => {
        setCreatedPullRequest(pullRequest);
        setStep('done');
      },
      onError: (error) => toastApiError(error, '설정 PR을 만들지 못했습니다.'),
    });
  };

  if (step === 'done' && createdPullRequest) {
    return (
      <Dialog
        open={open}
        onClose={handleClose}
        title="설정 PR을 만들었습니다"
        step="3 / 3"
        actions={<Button onClick={handleClose}>확인</Button>}
      >
        <p>저장소에서 PR을 검토하고 병합하세요. 병합하면 설정이 바뀝니다.</p>
        <div className="flex flex-col gap-2">
          <p className="text-label-14 text-foreground-muted">PR 주소</p>
          <CopyValue
            value={createdPullRequest.url}
            displayValue={formatRepositoryUrl(createdPullRequest.url)}
            copyLabel="PR 주소 복사"
            onCopy={() => toast('PR 주소를 복사했습니다', { icon: <CopyIcon /> })}
            onCopyError={() => toast.error('PR 주소를 복사하지 못했습니다')}
          />
        </div>
      </Dialog>
    );
  }

  if (step === 'preview' && preview.data) {
    return (
      <Dialog
        open={open}
        onClose={handleClose}
        title="변경 미리보기"
        step="2 / 3"
        actions={
          <>
            <Button variant="secondary" onClick={() => setStep('pick')}>
              이전
            </Button>
            <Button disabled={!preview.data.changed || create.isPending} onClick={handleCreate}>
              설정 PR 만들기
            </Button>
          </>
        }
      >
        <InfoTable
          rows={[
            { label: '저장소', value: formatRepositoryUrl(repositoryUrl), code: true },
            {
              label: '기준 브랜치',
              value: detail.config.baseBranch ?? detail.defaultBranch,
              code: true,
            },
            { label: '바뀌는 항목', value: changedCount > 0 ? `${changedCount}개` : '없음' },
          ]}
        />
        <ConfigDiff before={preview.data.currentContent} after={preview.data.content} />
        <Notice>
          {preview.data.changed
            ? '설정 PR을 병합해야 설정이 바뀝니다.'
            : '바뀐 설정이 없습니다. 이전 단계에서 항목을 바꾸세요.'}
        </Notice>
      </Dialog>
    );
  }

  return (
    <Dialog
      open={open}
      onClose={handleClose}
      title="설정 바꾸기"
      step="1 / 3"
      actions={
        <>
          <Button variant="secondary" onClick={handleClose}>
            취소
          </Button>
          <Button type="submit" form={FORM_ID} disabled={preview.isPending}>
            다음
          </Button>
        </>
      }
    >
      <form
        id={FORM_ID}
        className="flex flex-col gap-6"
        onSubmit={(event) => void handleSubmit(handleNext)(event)}
      >
        <SwitchField
          label="동기화 사용"
          description="새 변경을 동기화 PR로 받습니다."
          {...register('enabled')}
        />
        {groups.value.length > 0 && (
          <>
            <div className="flex flex-col items-start gap-2">
              <Notice className="w-full">
                새 항목을 자동으로 받습니다. 고정 선택으로 바꾸면 지금 받는 항목만 유지합니다.
              </Notice>
              <TextButton onClick={() => groups.onChange([])}>고정 선택으로 바꾸기</TextButton>
            </div>
            <section aria-labelledby="harness-groups-title" className="flex flex-col gap-2">
              <h3 id="harness-groups-title" className="text-label-14 text-foreground">
                자동으로 받을 도구
              </h3>
              <ul>
                {groupOptions.map(({ id, label }) => (
                  <li key={id} className="border-t border-line py-2">
                    <CheckboxOption
                      label={label}
                      checked={groups.value.includes(id)}
                      onChange={(event) => handleGroupChange(id, event.target.checked)}
                    />
                  </li>
                ))}
              </ul>
            </section>
          </>
        )}
        <ItemPicker
          items={detail.items}
          selectedIds={selectedItemIds.value}
          onChange={selectedItemIds.onChange}
        />
      </form>
    </Dialog>
  );
};
