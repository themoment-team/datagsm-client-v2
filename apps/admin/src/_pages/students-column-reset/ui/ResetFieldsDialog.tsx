import { useId } from 'react';

import { Button } from '@datagsm/core/shared/ui/button';
import { CheckboxOption } from '@datagsm/core/shared/ui/checkbox-option';
import { Dialog } from '@datagsm/core/shared/ui/dialog';
import { Notice } from '@datagsm/core/shared/ui/notice';

import { RESET_FIELDS, type ResetField, toggleResetField } from '../model/resetField';

interface ResetFieldsDialogProps {
  fields: ResetField[];
  onChange: (fields: ResetField[]) => void;
  onPrevious: () => void;
  onNext: () => void;
  onClose: () => void;
}

// 2단계(Figma 1089:58482). 비울 정보를 고른다.
// 바깥 클릭이나 ESC로 닫혀 고른 학생을 잃지 않게 닫기 버튼으로만 닫는다.
export const ResetFieldsDialog = ({
  fields,
  onChange,
  onPrevious,
  onNext,
  onClose,
}: ResetFieldsDialogProps) => {
  const labelId = useId();

  return (
    <Dialog
      open
      onClose={onClose}
      dismissible={false}
      title="컬럼 초기화"
      step="2 / 3"
      actions={
        <>
          <Button variant="secondary" onClick={onPrevious}>
            이전
          </Button>
          <Button disabled={fields.length === 0} onClick={onNext}>
            초기화
          </Button>
        </>
      }
    >
      <div role="group" aria-labelledby={labelId} className="flex flex-col gap-2">
        <p id={labelId} className="text-label-14 text-foreground">
          비울 정보
        </p>
        <ul>
          {RESET_FIELDS.map(({ value, label }) => (
            <li key={value} className="border-t border-line py-2">
              <CheckboxOption
                label={label}
                checked={fields.includes(value)}
                onChange={() => onChange(toggleResetField(fields, value))}
              />
            </li>
          ))}
        </ul>
      </div>
      <Notice>비운 정보는 학생이 다음에 로그인할 때 다시 입력합니다.</Notice>
    </Dialog>
  );
};
