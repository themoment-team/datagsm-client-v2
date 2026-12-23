'use client';

import { useState } from 'react';

import { Button } from '@datagsm/core/shared/ui/button';
import { CheckboxOption } from '@datagsm/core/shared/ui/checkbox-option';
import { Dialog } from '@datagsm/core/shared/ui/dialog';
import { InfoIcon, PlusIcon, ReloadIcon, WarningIcon } from '@datagsm/core/shared/ui/icon';
import { InputRow } from '@datagsm/core/shared/ui/input-row';
import { Skeleton } from '@datagsm/core/shared/ui/skeleton';
import { TextField } from '@datagsm/core/shared/ui/text-field';
import { toast } from '@datagsm/core/shared/ui/toast';
import { zodResolver } from '@hookform/resolvers/zod';
import { useQuery } from '@tanstack/react-query';
import { useController, useFieldArray, useForm } from 'react-hook-form';

import { clientQueries } from '../api/clientQueries';
import { useCreateClient } from '../api/useCreateClient';
import { useUpdateClient } from '../api/useUpdateClient';
import { toastClientError } from '../lib/format';
import { getScopeName, getUnavailableScopes, groupScopes } from '../lib/scope';
import {
  allowsNoRedirectUrl,
  type ClientFormValues,
  EMPTY_CLIENT_FORM,
  getClientFormSchema,
  toClientFormInput,
  toClientRequest,
  toUpdateClientRequest,
} from '../model/clientFormSchema';
import type { CreatedOauthClient, OauthClient } from '../model/types';

const FORM_ID = 'client-form';
const REDIRECT_URLS_LABEL_ID = 'client-form-redirect-urls';
const SCOPES_LABEL_ID = 'client-form-scopes';

type ClientFormDialogProps =
  | { mode: 'create'; onClose: () => void; onCreated: (client: CreatedOauthClient) => void }
  | { mode: 'edit'; client: OauthClient; onClose: () => void };

const ScopePicker = ({
  value,
  onChange,
  error,
}: {
  value: string[];
  onChange: (scopes: string[]) => void;
  error?: string;
}) => {
  const { data, isPending, refetch } = useQuery(clientQueries.availableScopes());
  // 처음 값(수정이면 클라이언트에 등록된 권한)으로 정해 해제해도 줄이 사라지지 않게 한다.
  const [initialScopes] = useState(value);

  const toggle = (scope: string, checked: boolean) =>
    onChange(checked ? [...value, scope] : value.filter((selected) => selected !== scope));

  const renderBody = () => {
    if (isPending) {
      return (
        <div aria-busy="true" className="flex flex-col gap-2">
          <Skeleton className="h-4 w-20" />
          <Skeleton className="h-12" />
          <Skeleton className="h-12" />
        </div>
      );
    }

    if (!data) {
      return (
        <div className="flex items-center justify-between gap-2 rounded border border-line py-1.5 pr-1.5 pl-4">
          <p className="text-label-14 text-foreground-muted">권한 범위를 불러오지 못했습니다.</p>
          <Button variant="ghost" onClick={() => void refetch()}>
            <ReloadIcon />
            다시 시도
          </Button>
        </div>
      );
    }

    return groupScopes(data).map(({ applicationId, title, scopes }) => (
      <section key={applicationId} aria-label={title} className="flex flex-col">
        <p aria-hidden="true" className="pb-2 text-label-14 text-foreground-muted">
          {title}
        </p>
        <ul>
          {scopes.map(({ scope, description }) => (
            <li key={scope} className="border-t border-line py-2">
              <CheckboxOption
                label={description}
                scope={getScopeName(scope)}
                checked={value.includes(scope)}
                onChange={(event) => toggle(scope, event.target.checked)}
              />
            </li>
          ))}
        </ul>
      </section>
    ));
  };

  // 애플리케이션에서 이름이 바뀌거나 지워진 권한. 남겨 둔 채 다른 권한을 고르면 서버가 거절하므로 보여 주고 해제하게 한다.
  const renderUnavailable = () => {
    const unavailable = data ? getUnavailableScopes(initialScopes, data) : [];
    if (unavailable.length === 0) return null;

    return (
      <section aria-label="제공하지 않는 권한" className="flex flex-col">
        <p aria-hidden="true" className="text-label-14 text-foreground-muted">
          제공하지 않는 권한
        </p>
        <p className="pb-2 text-caption-12 text-foreground-muted">
          애플리케이션에서 이름이 바뀌었거나 지워진 권한입니다. 해제하고 저장하세요.
        </p>
        <ul>
          {unavailable.map((scope) => (
            <li key={scope} className="border-t border-line py-2">
              <CheckboxOption
                label={getScopeName(scope)}
                scope={scope}
                checked={value.includes(scope)}
                onChange={(event) => toggle(scope, event.target.checked)}
              />
            </li>
          ))}
        </ul>
      </section>
    );
  };

  return (
    <div role="group" aria-labelledby={SCOPES_LABEL_ID} className="flex flex-col gap-2">
      <p id={SCOPES_LABEL_ID} className="text-label-14 text-foreground">
        권한 범위
      </p>
      {renderBody()}
      {renderUnavailable()}
      {error && (
        <p role="alert" className="flex items-center gap-1 text-label-14 text-error">
          <WarningIcon />
          <span className="min-w-0 flex-1">{error}</span>
        </p>
      )}
    </div>
  );
};

// Figma "Flow · 클라이언트 만들기"(오른쪽 카드 1/2)와 "클라이언트 수정"(1/1), 입력 오류·만드는 중·만들기 실패 케이스.
// 만들기에 성공하면 onCreated로 받은 secret을 넘기고, 부른 쪽이 완료 카드(2/2)를 띄운다.
// 처리하는 동안에는 닫지 않는다. 만들기 응답에만 있는 secret을 잃지 않게 하기 위해서다.
export const ClientFormDialog = (props: ClientFormDialogProps) => {
  const isEdit = props.mode === 'edit';
  const create = useCreateClient();
  const update = useUpdateClient(isEdit ? props.client.id : '');
  const isSubmitting = create.isPending || update.isPending;
  const editingClient = isEdit ? props.client : undefined;
  // 지울 수 있는 마지막 줄 수. 서버는 만들 때 리다이렉트 URL을 하나 이상 받지만, 처음부터 없던 클라이언트는 수정에서 비워 둘 수 있다.
  const minRedirectUrls = allowsNoRedirectUrl(editingClient) ? 0 : 1;
  const {
    register,
    control,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(getClientFormSchema(editingClient)),
    defaultValues: isEdit ? toClientFormInput(props.client) : EMPTY_CLIENT_FORM,
  });
  const redirectUrls = useFieldArray({ control, name: 'redirectUrls' });
  const { field: scopes } = useController({ control, name: 'scopes' });

  const close = () => {
    if (!isSubmitting) props.onClose();
  };

  const onSubmit = async (values: ClientFormValues) => {
    if (props.mode === 'create') {
      try {
        props.onCreated(await create.mutateAsync(toClientRequest(values)));
      } catch (error) {
        toastClientError(error, '클라이언트를 만들지 못했습니다');
      }
      return;
    }

    const request = toUpdateClientRequest(props.client, values);

    if (Object.keys(request).length === 0) {
      toast('바뀐 내용이 없습니다', { icon: <InfoIcon /> });
      return;
    }

    try {
      await update.mutateAsync(request);
      toast('저장했습니다', { description: '클라이언트 정보를 바꿨습니다.' });
      props.onClose();
    } catch (error) {
      toastClientError(error, '클라이언트를 저장하지 못했습니다');
    }
  };

  const submitLabel = isEdit
    ? update.isPending
      ? '저장하는 중…'
      : '저장'
    : create.isPending
      ? '만드는 중…'
      : '만들기';

  return (
    <Dialog
      open
      onClose={close}
      title={isEdit ? '클라이언트 수정' : '클라이언트 만들기'}
      step={isEdit ? '1 / 1' : '1 / 2'}
      actions={
        <>
          <Button variant="secondary" disabled={isSubmitting} onClick={close}>
            취소
          </Button>
          <Button type="submit" form={FORM_ID} disabled={isSubmitting}>
            {submitLabel}
          </Button>
        </>
      }
    >
      <form
        id={FORM_ID}
        noValidate
        className="flex flex-col gap-6"
        onSubmit={(event) => void handleSubmit(onSubmit)(event)}
      >
        <TextField
          label="클라이언트 이름"
          placeholder="클라이언트 이름을 입력하세요"
          hint="DataGSM 안에서만 보이는 이름입니다"
          error={errors.clientName?.message}
          {...register('clientName')}
        />
        <TextField
          label="서비스 이름"
          placeholder="로그인 화면에 보일 이름을 입력하세요"
          hint="로그인 화면에 보이는 이름입니다"
          error={errors.serviceName?.message}
          {...register('serviceName')}
        />
        <div role="group" aria-labelledby={REDIRECT_URLS_LABEL_ID} className="flex flex-col gap-2">
          <p id={REDIRECT_URLS_LABEL_ID} className="text-label-14 text-foreground">
            리다이렉트 URL
          </p>
          {redirectUrls.fields.map((field, index) => (
            <InputRow
              key={field.id}
              type="url"
              aria-label={`리다이렉트 URL ${index + 1}`}
              error={errors.redirectUrls?.[index]?.value?.message}
              onRemove={
                redirectUrls.fields.length > minRedirectUrls
                  ? () => redirectUrls.remove(index)
                  : undefined
              }
              {...register(`redirectUrls.${index}.value`)}
            />
          ))}
          <Button
            variant="secondary"
            className="w-full"
            onClick={() => redirectUrls.append({ value: '' })}
          >
            <PlusIcon />
            리다이렉트 URL 추가
          </Button>
        </div>
        <ScopePicker
          value={scopes.value}
          onChange={scopes.onChange}
          error={errors.scopes?.message}
        />
      </form>
    </Dialog>
  );
};
