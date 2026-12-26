'use client';

import { Badge } from '@datagsm/core/shared/ui/badge';
import { Button } from '@datagsm/core/shared/ui/button';
import { SelectField } from '@datagsm/core/shared/ui/select-field';
import { TextField } from '@datagsm/core/shared/ui/text-field';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm, useWatch } from 'react-hook-form';

import { AuthWindow } from '@/shared/ui/auth-window';

import {
  createDataEditSchema,
  type DataEditField,
  type DataEditFieldName,
  type DataEditValues,
} from '../model/dataEdit';

const TEXT_FIELDS = {
  STUDENT_NUMBER: { label: '학번', placeholder: '학번을 입력하세요', maxLength: 4 },
  DORMITORY_ROOM_NUMBER: {
    label: '기숙사 호실',
    placeholder: '기숙사 호실을 입력하세요',
    maxLength: 3,
  },
} as const;

const SELECT_FIELDS = {
  AUTONOMOUS_CLUB: { label: '자율동아리', placeholder: '자율동아리를 고르세요' },
  MAJOR_CLUB: { label: '전공동아리', placeholder: '전공동아리를 고르세요' },
} as const;

export interface DataEditPageProps {
  step: number;
  totalSteps: number;
  // 이 단계에 그릴 항목이다. 순서대로 그린다.
  fields: DataEditField[];
  defaultValues?: DataEditValues;
  // 서버가 거절한 항목의 문구(예: 이미 있는 학번). 입력 검증 오류가 있으면 그 문구가 먼저다.
  fieldErrors?: Partial<Record<DataEditFieldName, string>>;
  submitLabel: string;
  submitting?: boolean;
  onSubmit: (values: DataEditValues) => void;
}

// Figma DataGSMv2 "Modal/info1"(1101:53873)·"Modal/info2"(1101:53886)의 정보 변경 창이다.
// 창 안: 제목과 단계 배지(1 / 2) → 안내 문구 → 입력칸(간격 8) → 전체폭 버튼. 덩어리 사이 16은 AuthWindow가 준다.
// Figma처럼 라벨 없이 placeholder만 보이고, 화면 리더에는 aria-label로 항목 이름을 알린다.
// 단계가 하나뿐이면 배지를 그리지 않는다. 단계마다 폼을 새로 만들도록 쓰는 쪽이 key를 바꾼다.
// 버튼은 이 단계의 항목을 모두 채우기 전(앞뒤 공백 제외, 선택칸은 고르기 전)과 제출 중에 막는다. 형식 오류는 누른 뒤 칸마다 보인다.
export const DataEditPage = ({
  step,
  totalSteps,
  fields,
  defaultValues,
  fieldErrors,
  submitLabel,
  submitting = false,
  onSubmit,
}: DataEditPageProps) => {
  const names = fields.map(({ name }) => name);
  const {
    control,
    register,
    handleSubmit,
    formState: { errors, dirtyFields },
  } = useForm({
    resolver: zodResolver(createDataEditSchema(names)),
    defaultValues,
  });
  const values = useWatch({ control, name: names });
  const filled = values.every((value) => (value ?? '').trim() !== '');

  return (
    <AuthWindow
      title="정보 변경"
      titleAdornment={totalSteps > 1 && <Badge>{`${step} / ${totalSteps}`}</Badge>}
    >
      <p className="text-body-16-regular">
        관리자가 정보 변경을 요청했습니다. 바뀐 정보가 없으면 지금 정보를 그대로 입력하세요.
      </p>
      <form
        className="flex flex-col gap-4"
        onSubmit={(event) => void handleSubmit(onSubmit)(event)}
      >
        <div className="flex flex-col gap-2">
          {fields.map(({ name, options = [] }) => {
            // 서버가 거절한 값(예: 이미 있는 학번)의 문구는 그 칸을 고치면 숨긴다. 같은 값으로 되돌리면 다시 보인다.
            const error =
              errors[name]?.message ?? (dirtyFields[name] ? undefined : fieldErrors?.[name]);

            if (name === 'AUTONOMOUS_CLUB' || name === 'MAJOR_CLUB') {
              const { label, placeholder } = SELECT_FIELDS[name];
              return (
                <SelectField
                  key={name}
                  {...register(name)}
                  aria-label={label}
                  placeholder={placeholder}
                  error={error}
                >
                  {options.map((option) => (
                    <option key={option.value} value={String(option.value)}>
                      {option.label}
                    </option>
                  ))}
                </SelectField>
              );
            }

            const { label, placeholder, maxLength } = TEXT_FIELDS[name];
            return (
              <TextField
                key={name}
                {...register(name)}
                type="text"
                inputMode="numeric"
                autoComplete="off"
                maxLength={maxLength}
                aria-label={label}
                placeholder={placeholder}
                error={error}
              />
            );
          })}
        </div>
        <Button type="submit" className="w-full" disabled={!filled || submitting}>
          {submitting ? '저장하는 중…' : submitLabel}
        </Button>
      </form>
    </AuthWindow>
  );
};
