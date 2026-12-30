'use client';

import { useState } from 'react';

import { Button } from '@datagsm/core/shared/ui/button';
import { Dialog } from '@datagsm/core/shared/ui/dialog';
import { TextField } from '@datagsm/core/shared/ui/text-field';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm, useWatch } from 'react-hook-form';

import { isApiKeyGone } from '../api/apiKeyCache';
import { useExtendApiKey } from '../api/useExtendApiKey';
import { formatLongDate, getDialogName } from '../lib/apiKeyDisplay';
import type { ApiKey } from '../model/apiKey';
import {
  EXTEND_DAYS_MESSAGE,
  type ExtendApiKeyRequest,
  ExtendApiKeySchema,
} from '../model/extendApiKeySchema';
import { toastApiKeyFailure } from './toastApiKeyFailure';

const FORM_ID = 'extend-api-key-form';

interface ExtendApiKeyDialogProps {
  apiKey: ApiKey;
  onClose: () => void;
}

// Figma Flow 21: 연장 일수 입력(1089:64236, 입력 전 2521:49606) → 연장 완료(1089:64535).
export const ExtendApiKeyDialog = ({ apiKey, onClose }: ExtendApiKeyDialogProps) => {
  const { mutateAsync } = useExtendApiKey(apiKey.id);
  const [newExpiresAt, setNewExpiresAt] = useState<string | null>(null);
  const {
    register,
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(ExtendApiKeySchema),
    defaultValues: { days: '' },
  });
  const days = useWatch({ control, name: 'days' });

  const close = () => {
    if (!isSubmitting) onClose();
  };

  const onSubmit = async (values: ExtendApiKeyRequest) => {
    try {
      setNewExpiresAt((await mutateAsync(values)).expiresAt);
    } catch (error) {
      toastApiKeyFailure(error, '만료 기한을 연장하지 못했습니다');
      // 다시 시도할 수 있는 실패면 적은 일수를 잃지 않게 창을 열어 둔다.
      if (isApiKeyGone(error)) onClose();
    }
  };

  if (newExpiresAt !== null) {
    return (
      // key를 달리해 새 창으로 연다. 사라진 '연장' 버튼에 있던 포커스가 새 창으로 옮겨 간다.
      <Dialog
        key="extended"
        open
        onClose={onClose}
        title="만료 기한을 연장했습니다"
        step="2 / 2"
        actions={<Button onClick={onClose}>확인</Button>}
      >
        <p>새 만료일은 {formatLongDate(newExpiresAt)}입니다.</p>
      </Dialog>
    );
  }

  return (
    <Dialog
      key="extend"
      open
      onClose={close}
      title={`‘${getDialogName(apiKey)}’ 키의 만료 기한을 연장할까요?`}
      step="1 / 2"
      actions={
        <>
          <Button variant="secondary" disabled={isSubmitting} onClick={close}>
            취소
          </Button>
          <Button type="submit" form={FORM_ID} disabled={days.trim() === '' || isSubmitting}>
            {isSubmitting ? '연장하는 중…' : '연장'}
          </Button>
        </>
      }
    >
      <form id={FORM_ID} noValidate onSubmit={(event) => void handleSubmit(onSubmit)(event)}>
        {/* 서버는 원래 만료일에 더하지 않고 오늘부터 센다. 남은 기간보다 짧게 적으면 만료일이 앞당겨지므로 알린다. */}
        <TextField
          label="연장 일수"
          inputMode="numeric"
          autoComplete="off"
          placeholder={EXTEND_DAYS_MESSAGE}
          hint="오늘부터 입력한 일수 뒤가 새 만료일이 됩니다."
          error={errors.days?.message}
          {...register('days')}
        />
      </form>
    </Dialog>
  );
};
