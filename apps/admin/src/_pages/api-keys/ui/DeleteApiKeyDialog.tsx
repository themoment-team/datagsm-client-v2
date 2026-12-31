'use client';

import { ConfirmDialog } from '@datagsm/core/shared/ui/dialog';
import { Notice } from '@datagsm/core/shared/ui/notice';
import { toast } from '@datagsm/core/shared/ui/toast';

import { toastApiError } from '@/shared/lib/toast-api-error';

import { isApiKeyGone } from '../api/apiKeyCache';
import { useDeleteApiKey } from '../api/useDeleteApiKey';
import { getDialogName } from '../lib/apiKeyDisplay';
import type { ApiKey } from '../model/apiKey';
import { ApiKeyInfoTable } from './ApiKeyInfoTable';

interface DeleteApiKeyDialogProps {
  apiKey: ApiKey;
  onClose: () => void;
  // 키가 삭제됐거나 이미 서버에 없을 때 부른다. 창도 닫아야 한다.
  onGone: () => void;
}

// Figma Flow 21 "삭제 확인"(1089:65182).
export const DeleteApiKeyDialog = ({ apiKey, onClose, onGone }: DeleteApiKeyDialogProps) => {
  const { mutateAsync, isPending } = useDeleteApiKey(apiKey.id);

  const handleConfirm = async () => {
    try {
      await mutateAsync();
      toast('API 키를 삭제했습니다');
      onGone();
    } catch (error) {
      toastApiError(error, 'API 키를 삭제하지 못했습니다');
      if (isApiKeyGone(error)) onGone();
      else onClose();
    }
  };

  return (
    <ConfirmDialog
      open
      title={`‘${getDialogName(apiKey)}’ 키를 삭제할까요?`}
      step="1 / 1"
      confirmLabel={isPending ? '삭제하는 중…' : '삭제'}
      pending={isPending}
      onConfirm={() => void handleConfirm()}
      onCancel={onClose}
    >
      <ApiKeyInfoTable apiKey={apiKey} />
      <p>이 키로 보내는 요청은 바로 막힙니다.</p>
      <Notice kind="warning">삭제된 API 키는 되돌릴 수 없습니다.</Notice>
    </ConfirmDialog>
  );
};
