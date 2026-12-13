'use client';

import { useState } from 'react';

import { ApiError } from '@datagsm/core/shared/api';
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
import { useQueryClient } from '@tanstack/react-query';
import { useController, useForm, useWatch } from 'react-hook-form';

import { harnessRepositoryQueries } from '../api/harnessRepositoryQueries';
import { useCreateHarnessConfigPullRequest } from '../api/useCreateHarnessConfigPullRequest';
import { usePreviewHarnessConfig } from '../api/usePreviewHarnessConfig';
import { formatRepositoryUrl, toastConfigError } from '../lib/format';
import { getHarnessGroups, toggleHarnessGroup } from '../lib/harnessItems';
import { type HarnessConfigFormValues, HarnessConfigSchema } from '../model/harnessConfigSchema';
import { useRelatedHelpSection } from '../model/relatedHelpSection';
import type {
  HarnessConfigPreview,
  HarnessPullRequest,
  HarnessRepositoryDetail,
} from '../model/types';
import { ConfigDiff } from './ConfigDiff';
import { InfoTable } from './InfoTable';
import { ItemPicker } from './ItemPicker';

const FORM_ID = 'harness-config-form';

type Step = 'pick' | 'preview' | 'done';

interface ConfigDialogProps {
  onClose: () => void;
  // 조회 키와 같은 값(목록의 owner·repo)이다. 상세의 owner·repo는 GitHub가 대소문자를 바꿔 줄 수 있어 쓰지 않는다.
  owner: string;
  repo: string;
  detail: HarnessRepositoryDetail;
  repositoryUrl: string;
}

const toDefaultValues = (detail: HarnessRepositoryDetail): HarnessConfigFormValues => ({
  enabled: detail.config.enabled,
  selectedItemIds: detail.items.filter((item) => item.selected).map((item) => item.id),
  groups: detail.config.groups,
});

// 미리보기 표의 '바뀌는 항목'. 항목은 그대로이고 동기화 스위치만 바꿨으면 Figma "동기화 끔 · 변경 미리보기"처럼 그 변경을 적는다.
const describeChanges = (preview: HarnessConfigPreview, enabled: boolean, wasEnabled: boolean) => {
  const count =
    preview.addedItemIds.length +
    preview.removedItemIds.length +
    preview.removedStaleOverrideIds.length;

  if (count > 0) return `${count}개`;
  if (enabled !== wasEnabled) return enabled ? '동기화 켬' : '동기화 끔';

  return '없음';
};

// Figma "Flow 34"의 오른쪽 카드. 항목 고르기(1/3) → 변경 미리보기(2/3) → 설정 PR 완료 알림(3/3).
// 미리보기한 선택 그대로(preview.variables) 설정 PR을 만든다. 사용자가 확인하지 않은 변경이 PR로 나가지 않게 하려는 것이다.
// 자동 수신(groups가 있음)이면 1단계에 '자동으로 받을 도구'와 '고정 선택으로 바꾸기'를 둔다(Figma "Flow 34 · 2").
// 고정 선택이면 항목만 고른다("케이스 / 고정 선택으로 바꾼 뒤"). 도구를 모두 빼도 고정 선택이 된다(서버와 같은 규칙).
// 도구를 모두 뺀 경우에는 절을 남겨 다시 고를 수 있게 하고, '고정 선택으로 바꾸기'를 눌렀을 때만 절을 숨긴다.
// 열 때만 마운트한다. 폼 기본값을 그때의 상세로 정해, 설정 PR을 병합한 뒤 다시 열어도 최신 설정에서 시작한다.
export const ConfigDialog = ({
  onClose,
  owner,
  repo,
  detail,
  repositoryUrl,
}: ConfigDialogProps) => {
  const queryClient = useQueryClient();
  const [step, setStep] = useState<Step>('pick');
  const [createdPullRequest, setCreatedPullRequest] = useState<HarnessPullRequest | null>(null);
  const { register, control, handleSubmit } = useForm({
    resolver: zodResolver(HarnessConfigSchema),
    defaultValues: toDefaultValues(detail),
  });
  const { field: selectedItemIds } = useController({ control, name: 'selectedItemIds' });
  const { field: groups } = useController({ control, name: 'groups' });
  const enabled = useWatch({ control, name: 'enabled' });
  // '자동으로 받을 도구' 절을 보일지. 도구 체크를 모두 풀어도 절을 남겨 다시 고를 수 있게 하고,
  // '고정 선택으로 바꾸기'를 눌렀을 때만 숨긴다. 서버로 보내는 값은 groups 그대로다(비면 고정 선택).
  const [autoReceive, setAutoReceive] = useState(detail.config.groups.length > 0);
  const groupOptions = getHarnessGroups(detail.items);
  const preview = usePreviewHarnessConfig(owner, repo);
  const create = useCreateHarnessConfigPullRequest(owner, repo);
  useRelatedHelpSection(step === 'pick' ? 'items' : 'config-pr');

  // 400(기준 브랜치 없음, 고른 항목이 최신 목록에 없음)이면 상세를 다시 읽어 최신 항목 목록을 받는다.
  const handleError = (error: unknown, fallback: string) => {
    toastConfigError(error, fallback);

    if (error instanceof ApiError && error.status === 400) {
      void queryClient.invalidateQueries({
        queryKey: harnessRepositoryQueries.detail(owner, repo).queryKey,
      });
    }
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
    preview.mutate(values, {
      onSuccess: () => setStep('preview'),
      onError: (error) => handleError(error, '변경 내용을 계산하지 못했습니다'),
    });
  };

  const handleCreate = () => {
    if (!preview.variables) return;

    create.mutate(preview.variables, {
      onSuccess: (pullRequest) => {
        setCreatedPullRequest(pullRequest);
        setStep('done');
      },
      onError: (error) => handleError(error, '설정 PR을 만들지 못했습니다'),
    });
  };

  if (step === 'done' && createdPullRequest) {
    return (
      <Dialog
        open
        onClose={onClose}
        title="설정 PR을 만들었습니다"
        step="3 / 3"
        actions={<Button onClick={onClose}>확인</Button>}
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
        open
        onClose={onClose}
        title="변경 미리보기"
        step="2 / 3"
        actions={
          <>
            <Button variant="secondary" onClick={() => setStep('pick')}>
              이전
            </Button>
            <Button disabled={!preview.data.changed || create.isPending} onClick={handleCreate}>
              {create.isPending ? '만드는 중…' : '설정 PR 만들기'}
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
            {
              label: '바뀌는 항목',
              value: describeChanges(
                preview.data,
                preview.variables?.enabled ?? detail.config.enabled,
                detail.config.enabled,
              ),
            },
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
      open
      onClose={onClose}
      title="설정 바꾸기"
      step="1 / 3"
      actions={
        <>
          <Button variant="secondary" onClick={onClose}>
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
          description={
            enabled
              ? '새 변경을 동기화 PR로 받습니다.'
              : '새 동기화 PR과 정리 PR을 만들지 않습니다.'
          }
          {...register('enabled')}
        />
        {autoReceive && (
          <>
            <div className="flex flex-col items-start gap-2">
              <Notice className="w-full">
                새 항목을 자동으로 받습니다. 고정 선택으로 바꾸면 지금 받는 항목만 유지합니다.
              </Notice>
              <TextButton
                onClick={() => {
                  groups.onChange([]);
                  setAutoReceive(false);
                }}
              >
                고정 선택으로 바꾸기
              </TextButton>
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
