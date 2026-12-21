'use client';

import { Button } from '@datagsm/core/shared/ui/button';
import { CopyValue } from '@datagsm/core/shared/ui/copy-value';
import { Dialog } from '@datagsm/core/shared/ui/dialog';
import { CopyIcon } from '@datagsm/core/shared/ui/icon';
import { Notice } from '@datagsm/core/shared/ui/notice';
import { toast } from '@datagsm/core/shared/ui/toast';

import type { CreatedOauthClient } from '../model/types';

interface ClientCreatedDialogProps {
  client: CreatedOauthClient;
  onClose: () => void;
}

// Figma "OAuth 클라이언트 만들기 완료"(오른쪽 카드 2/2)와 "케이스 / OAuth 클라이언트 · 시크릿 복사".
// secret은 이 창을 닫으면 다시 볼 수 없다(서버는 해시만 저장한다). 그래서 ESC나 바깥 클릭으로는 닫지 않고
// '확인'과 닫기 버튼으로만 닫는다.
export const ClientCreatedDialog = ({ client, onClose }: ClientCreatedDialogProps) => (
  <Dialog
    open
    onClose={onClose}
    dismissible={false}
    title="클라이언트를 만들었습니다"
    step="2 / 2"
    actions={<Button onClick={onClose}>확인</Button>}
  >
    <div className="flex flex-col gap-2">
      <p className="text-label-14 text-foreground-muted">클라이언트 ID</p>
      <CopyValue
        value={client.clientId}
        copyLabel="클라이언트 ID 복사"
        onCopy={() =>
          toast('복사했습니다', {
            description: '클라이언트 ID를 클립보드에 넣었습니다.',
            icon: <CopyIcon />,
          })
        }
        onCopyError={() => toast.error('클라이언트 ID를 복사하지 못했습니다')}
      />
    </div>
    <div className="flex flex-col gap-2">
      <p className="text-label-14 text-foreground-muted">클라이언트 시크릿</p>
      <CopyValue
        value={client.clientSecret}
        copyLabel="클라이언트 시크릿 복사"
        onCopy={() => toast('클라이언트 시크릿을 복사했습니다', { icon: <CopyIcon /> })}
        onCopyError={() => toast.error('클라이언트 시크릿을 복사하지 못했습니다')}
      />
    </div>
    <Notice kind="warning">
      클라이언트 시크릿은 다시 볼 수 없습니다. 지금 복사해 안전한 곳에 두세요.
    </Notice>
  </Dialog>
);
