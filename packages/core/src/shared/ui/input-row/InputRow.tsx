import { Button } from '@datagsm/core/shared/ui/button';
import { TrashIcon } from '@datagsm/core/shared/ui/icon';
import { TextField } from '@datagsm/core/shared/ui/text-field';
import type { ComponentProps } from 'react';

// 라벨은 바깥 항목 제목이 맡으므로 TextField의 라벨 줄과 action 자리는 받지 않는다.
interface InputRowProps extends Omit<
  ComponentProps<typeof TextField>,
  'label' | 'info' | 'action' | 'aria-label'
> {
  // 눈에 보이는 라벨이 없어 입력 이름을 필수로 받는다(예: '리다이렉트 URL 1'). 삭제 버튼 이름도 여기서 만든다.
  'aria-label': string;
  // 있으면 오른쪽에 삭제 버튼을 그린다. 한 줄만 남아 지울 수 없을 때처럼 버튼을 숨길 때는 넘기지 않는다.
  onRemove?: () => void;
}

// Figma DataGSMv2 "WF/Input row"(745:1910)를 옮겼다. 리다이렉트 URL처럼 여러 값을 받는 입력의 한 줄이다.
// - 입력칸은 WF/Input field와 같아(높이 48, 좌우 16, 1px line 선, body-16-regular) TextField를 그대로 쓴다.
//   입력칸과 버튼 사이 간격 8, 세로 가운데 정렬도 TextField의 action 자리와 같다.
// - 삭제 버튼은 WF/Button Ghost(높이 36, 좌우 14, label-14)에 WF/icon/trash와 '삭제'다. Figma에서 끌 수 있는 선택 요소다.
// - 버튼 이름은 '<입력 이름> 삭제'다. 줄마다 '삭제'만 있으면 화면 리더에서 어느 줄인지 구별되지 않는다.
//   보이는 글자 '삭제'가 이름 안에 들어 있어 음성 입력으로도 누를 수 있다(WCAG 2.5.3).
// - 오류(error)·안내(hint) 문구는 Figma에 없지만 TextField가 그대로 받아 줄 아래에 그린다(값 검증 실패 등).
// - disabled면 입력과 함께 삭제 버튼도 잠근다.
// className은 바깥 래퍼에, 나머지 props(name·value·onChange·ref 등)는 input에 넘긴다.
// React Hook Form의 register 결과를 그대로 펼칠 수 있다:
// <InputRow {...register(`redirectUris.${index}.value`)} aria-label={`리다이렉트 URL ${index + 1}`} onRemove={() => remove(index)} />
export const InputRow = ({ onRemove, disabled, ...props }: InputRowProps) => (
  <TextField
    disabled={disabled}
    action={
      onRemove && (
        <Button
          variant="ghost"
          aria-label={`${props['aria-label']} 삭제`}
          disabled={disabled}
          onClick={onRemove}
        >
          <TrashIcon />
          삭제
        </Button>
      )
    }
    {...props}
  />
);
