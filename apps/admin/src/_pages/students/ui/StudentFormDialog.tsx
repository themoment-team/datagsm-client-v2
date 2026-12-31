'use client';

import { type SubmitEvent, useState } from 'react';

import { ApiError } from '@datagsm/core/shared/api';
import { Button } from '@datagsm/core/shared/ui/button';
import { ConfirmDialog, Dialog } from '@datagsm/core/shared/ui/dialog';
import { InfoIcon } from '@datagsm/core/shared/ui/icon';
import { Notice } from '@datagsm/core/shared/ui/notice';
import { SelectField } from '@datagsm/core/shared/ui/select-field';
import { TextField } from '@datagsm/core/shared/ui/text-field';
import { toast } from '@datagsm/core/shared/ui/toast';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm, useWatch } from 'react-hook-form';

import {
  isEnrolledRole,
  type Student,
  STUDENT_MAJOR_LABEL,
  STUDENT_ROLE_LABEL,
  STUDENT_SEX_LABEL,
  type StudentRole,
} from '@/entities/student';

import { useCreateStudent } from '../api/useCreateStudent';
import { StudentChangedError, useUpdateStudent } from '../api/useUpdateStudent';
import {
  EMPTY_STUDENT_FORM,
  ENROLLED_STUDENT_ROLES,
  getMajorByStudentNumber,
  isStudentFormFilled,
  STUDENT_SEXES,
  StudentFormSchema,
  type StudentFormValues,
  toCreateStudentRequest,
  toStudentFormInput,
} from '../model/studentFormSchema';
import { StudentFormClubFields } from './StudentFormClubFields';

const FORM_ID = 'student-form';
const LEFT_ROLES = ['GRADUATE', 'WITHDRAWN'] as const satisfies StudentRole[];

type LeftRole = (typeof LEFT_ROLES)[number];

interface StudentFormDialogProps {
  // 없으면 추가, 있으면 수정이다.
  student?: Student;
  onClose: () => void;
  onCreated: (student: Student) => void;
  onSaved: () => void;
}

// 409 문구("이미 존재하는 이메일입니다."·"이미 존재하는 학번입니다.")로 칸을 찾는다. 서버는 칸 이름을 따로 주지 않는다.
const getConflictField = (error: ApiError) => {
  if (error.status !== 409) return null;
  if (error.message.includes('이메일')) return 'email';
  if (error.message.includes('학번')) return 'studentNumber';

  return null;
};

// Figma "학생 추가"(1089:54148, 1/2)와 "학생 정보 수정"(1089:55100, 1/1).
// 졸업·자퇴로 바꿀 때는 서버가 구분만 받으므로 다른 칸을 막고, 지워지는 정보를 확인받은 뒤 보낸다(확인 창은 Figma에 없다).
export const StudentFormDialog = ({
  student: initialStudent,
  onClose,
  onCreated,
  onSaved,
}: StudentFormDialogProps) => {
  // 저장이 일부만 되면 목록을 다시 받으며 부른 쪽의 학생이 바뀔 수 있다. 창을 연 학생을 끝까지 쓴다.
  const [student] = useState(initialStudent);
  const [isConfirming, setIsConfirming] = useState(false);
  const create = useCreateStudent();
  const update = useUpdateStudent(student);
  const isSubmitting = create.isPending || update.isPending;
  const {
    register,
    control,
    getValues,
    handleSubmit,
    setError,
    clearErrors,
    formState: { errors, isDirty, dirtyFields },
  } = useForm({
    resolver: zodResolver(StudentFormSchema),
    defaultValues: student ? toStudentFormInput(student) : EMPTY_STUDENT_FORM,
  });
  const input = useWatch({ control });
  const leftRole = LEFT_ROLES.find((role) => role === input.role);
  const isLeft = leftRole !== undefined;
  const major = getMajorByStudentNumber(input.studentNumber ?? '');
  // 재학생으로 되돌리다 구분(PATCH)만 바뀌고 나머지(PUT)는 실패했다. 창을 닫아도 서버에는 학번 없는 재학생으로 남는다.
  const isPartlySaved =
    update.isError &&
    student !== undefined &&
    !isEnrolledRole(student.role) &&
    update.serverRole !== undefined &&
    isEnrolledRole(update.serverRole);
  const serverErrorNotice = errors.root?.server && (
    <Notice kind="warning" role="alert">
      {errors.root.server.message}
    </Notice>
  );

  const close = () => {
    if (!isSubmitting) onClose();
  };

  const handleError = (error: unknown, fallback: string) => {
    if (error instanceof StudentChangedError) {
      setError('root.server', {
        message: '그 사이 학생 정보가 바뀌어 저장하지 못했습니다. 창을 닫고 다시 열어 확인하세요.',
      });
      return;
    }
    if (!(error instanceof ApiError)) throw error;

    const field = getConflictField(error);

    if (field) {
      setError(field, { message: error.message }, { shouldFocus: true });
      return;
    }

    // 4xx는 서버 문구가 이유를 알려 준다. 그 밖의 실패(5xx, 응답 없음)는 정한 문구를 쓴다.
    const isClientError = error.status >= 400 && error.status < 500;
    setError('root.server', {
      message: isClientError ? error.message : `${fallback}. 잠시 뒤 다시 시도하세요.`,
    });
  };

  const toastUnchanged = () => toast('바뀐 내용이 없습니다', { icon: <InfoIcon /> });

  const saveLeftRole = async (role: LeftRole) => {
    // handleSubmit을 거치지 않아 앞서 난 오류를 직접 지운다.
    clearErrors('root.server');
    try {
      await update.mutateAsync({ role });
      onSaved();
    } catch (error) {
      handleError(error, '학생 정보를 저장하지 못했습니다');
    }
  };

  const onSubmit = async (values: StudentFormValues) => {
    if (!student) {
      try {
        onCreated(await create.mutateAsync(toCreateStudentRequest(values)));
      } catch (error) {
        handleError(error, '학생을 추가하지 못했습니다');
      }
      return;
    }

    if (!isDirty) {
      toastUnchanged();
      return;
    }

    try {
      await update.mutateAsync({ input: getValues(), dirtyFields });
      onSaved();
    } catch (error) {
      handleError(error, '학생 정보를 저장하지 못했습니다');
    }
  };

  const handleFormSubmit = (event: SubmitEvent<HTMLFormElement>) => {
    if (!leftRole) {
      void handleSubmit(onSubmit)(event);
      return;
    }

    event.preventDefault();

    if (leftRole === update.serverRole) {
      toastUnchanged();
    } else if (update.serverRole && isEnrolledRole(update.serverRole)) {
      setIsConfirming(true);
    } else {
      // 졸업생과 자퇴생 사이는 이미 정보가 지워져 있어 확인하지 않는다.
      void saveLeftRole(leftRole);
    }
  };

  if (student && leftRole && isConfirming) {
    return (
      <ConfirmDialog
        open
        title={`${student.name} 학생을 ${STUDENT_ROLE_LABEL[leftRole]}으로 바꿀까요?`}
        confirmLabel={update.isPending ? '바꾸는 중…' : '바꾸기'}
        cancelLabel="이전"
        pending={update.isPending}
        onConfirm={() => void saveLeftRole(leftRole)}
        onCancel={() => setIsConfirming(false)}
      >
        <p className="text-body-16-regular text-foreground">
          학과, 학번, 전공, 기숙사 호실, 전공동아리, 자율동아리가 지워집니다. 동아리 부장이면 부장
          지정도 해제됩니다.
        </p>
        <Notice kind="warning">지워진 정보는 되돌릴 수 없습니다.</Notice>
        {serverErrorNotice}
      </ConfirmDialog>
    );
  }

  const submitLabel = student
    ? isSubmitting
      ? '저장하는 중…'
      : '저장'
    : isSubmitting
      ? '추가하는 중…'
      : '추가';

  return (
    <Dialog
      open
      onClose={close}
      title={student ? '학생 정보 수정' : '학생 추가'}
      step={student ? '1 / 1' : '1 / 2'}
      actions={
        <>
          <Button variant="secondary" disabled={isSubmitting} onClick={close}>
            취소
          </Button>
          <Button
            type="submit"
            form={FORM_ID}
            disabled={isSubmitting || (!isLeft && !isStudentFormFilled(input))}
          >
            {submitLabel}
          </Button>
        </>
      }
    >
      <form id={FORM_ID} noValidate className="flex flex-col gap-6" onSubmit={handleFormSubmit}>
        <TextField
          label="이름"
          placeholder="이름을 입력하세요"
          disabled={isLeft}
          error={errors.name?.message}
          {...register('name')}
        />
        <TextField
          type="email"
          label="이메일"
          placeholder="학교 이메일을 입력하세요"
          disabled={isLeft}
          error={errors.email?.message}
          {...register('email')}
        />
        <div className="grid grid-cols-2 gap-4">
          <SelectField
            label="성별"
            placeholder="성별을 고르세요"
            className="min-w-0"
            disabled={isLeft}
            error={errors.sex?.message}
            {...register('sex')}
          >
            {STUDENT_SEXES.map((sex) => (
              <option key={sex} value={sex}>
                {STUDENT_SEX_LABEL[sex]}
              </option>
            ))}
          </SelectField>
          <SelectField
            label="구분"
            placeholder="구분을 고르세요"
            className="min-w-0"
            error={errors.role?.message}
            {...register('role')}
          >
            {/* 추가할 때는 재학생만 만든다. */}
            {[...ENROLLED_STUDENT_ROLES, ...(student ? LEFT_ROLES : [])].map((role) => (
              <option key={role} value={role}>
                {STUDENT_ROLE_LABEL[role]}
              </option>
            ))}
          </SelectField>
        </div>
        {isLeft && (
          <Notice role="status">
            졸업생과 자퇴생은 구분만 저장합니다. 다른 정보는 바꿀 수 없습니다.
          </Notice>
        )}
        <div className="grid grid-cols-2 gap-4">
          <TextField
            label="학번"
            placeholder="학번을 입력하세요"
            inputMode="numeric"
            className="min-w-0"
            disabled={isLeft}
            error={errors.studentNumber?.message}
            {...register('studentNumber')}
          />
          <TextField
            label="기숙사 호실"
            placeholder="기숙사 호실을 입력하세요"
            inputMode="numeric"
            className="min-w-0"
            disabled={isLeft}
            error={errors.dormitoryRoom?.message}
            {...register('dormitoryRoom')}
          />
        </div>
        <TextField
          label="학과"
          placeholder="학번을 입력하면 정해집니다"
          disabled
          value={major ? STUDENT_MAJOR_LABEL[major] : ''}
        />
        <StudentFormClubFields
          student={student}
          register={register}
          hasMajorClub={Boolean(input.majorClubId)}
          disabled={isLeft}
        />
        {isPartlySaved && (
          <Notice kind="warning" role="alert">
            재학생으로는 바뀌었지만 학번 등 나머지 정보는 저장되지 않았습니다. 확인하고 다시
            저장하세요.
          </Notice>
        )}
        {serverErrorNotice}
      </form>
    </Dialog>
  );
};
