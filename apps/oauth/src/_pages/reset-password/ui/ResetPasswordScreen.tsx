'use client';

import { useState } from 'react';

import { formatRemainingTime } from '@datagsm/core/entities/auth-session';
import { Button } from '@datagsm/core/shared/ui/button';
import { TextButton } from '@datagsm/core/shared/ui/text-button';
import { TextField } from '@datagsm/core/shared/ui/text-field';
import { toast } from '@datagsm/core/shared/ui/toast';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm, useWatch } from 'react-hook-form';
import type { z } from 'zod';

import type { ActionResult } from '@/shared/api/index.server';
import {
  closeWindow,
  CODE_LENGTH,
  parseSchoolEmail,
  SCHOOL_EMAIL_DOMAIN,
  useCodeTimer,
} from '@/shared/lib';
import { AuthWindow } from '@/shared/ui/auth-window';

import {
  resetPassword,
  type ResetPasswordResult,
  sendResetPasswordCode,
} from '../api/resetPasswordActions';
import {
  RESET_PASSWORD_DEFAULT_VALUES,
  ResetPasswordSchema,
  toResetPasswordRequest,
} from '../model/resetPasswordSchema';
import { ResetPasswordDonePage } from './ResetPasswordDonePage';

const MESSAGE = {
  codeSent: '인증 코드를 보냈습니다. 메일함을 확인하세요',
  codeMismatch: '인증 코드가 일치하지 않습니다',
  codeExpired: '인증 시간이 지났습니다. 코드를 다시 받으세요',
  samePassword: '이전 비밀번호와 같습니다. 다른 비밀번호를 입력하세요',
  checkEmail: '이메일 아이디를 확인하세요',
  sendFailed: '인증 코드를 보내지 못했습니다. 잠시 뒤 다시 시도하세요',
  resetFailed: '비밀번호를 바꾸지 못했습니다. 잠시 뒤 다시 시도하세요',
} as const;

// Server Function 호출 자체가 실패해도(네트워크 끊김, 배포 교체) 화면이 멈추지 않게 실패 결과로 바꾼다.
const sendFailed = (): ActionResult => ({ ok: false, status: 0, message: '' });
const resetFailed = (): ResetPasswordResult => ({
  ok: false,
  status: 0,
  message: '',
  step: 'change',
});

interface ResetPasswordScreenProps {
  clientUrl: string;
}

// Figma DataGSMv2 "비밀번호 초기화"와 케이스들(코드 불일치, 이전 비밀번호와 같음, 확인 불일치, 인증 시간 만료)이다.
// - 이메일과 인증 코드 칸은 회원가입과 같다(보내기 전 코드 칸 잠김, 보낸 뒤 '재전송'과 남은 시간).
// - 코드 확인 단계가 따로 없어서 '비밀번호 바꾸기' 한 번에 코드 확인과 변경을 보낸다.
// - '비밀번호 바꾸기'는 네 칸을 모두 채우기 전(앞뒤 공백 제외)에, '코드 전송'은 이메일 아이디가 비어 있으면 막는다.
//   형식(코드 자릿수, 비밀번호 규칙)과 확인 일치는 누른 뒤 칸 아래에 알린다.
// - '로그인으로 돌아가기'는 로그인 화면이 이 화면을 새 탭으로 열었으므로 이 탭을 닫는다.
// - Figma "존재하지 않는 이메일" 케이스는 그리지 않는다. 인가 서버가 가입하지 않은 이메일에도 코드 전송을 성공(204)으로
//   돌려주고 메일만 보내지 않기 때문이다. 그런 이메일은 코드를 입력하면 '인증 시간이 지났습니다'가 된다.
export const ResetPasswordScreen = ({ clientUrl }: ResetPasswordScreenProps) => {
  const {
    control,
    register,
    handleSubmit,
    trigger,
    getValues,
    setValue,
    setError,
    clearErrors,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(ResetPasswordSchema),
    defaultValues: RESET_PASSWORD_DEFAULT_VALUES,
  });
  const [emailId, code, password, passwordConfirm] = useWatch({
    control,
    name: ['emailId', 'code', 'password', 'passwordConfirm'],
  });
  const emailFilled = emailId.trim() !== '';
  const filled =
    emailFilled && [code, password, passwordConfirm].every((value) => value.trim() !== '');

  const [sending, setSending] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);
  const codeTimer = useCodeTimer({
    onExpire: () => setError('code', { message: MESSAGE.codeExpired }),
  });

  const sendCode = async () => {
    if (!(await trigger('emailId'))) return;

    const email = parseSchoolEmail(getValues('emailId'));
    const attempt = codeTimer.beginAttempt();
    setSending(true);
    const result = await sendResetPasswordCode(email).catch(sendFailed);
    setSending(false);

    // 기다리는 동안 이메일을 고쳤으면 이 응답은 다른 이메일의 것이라 버린다.
    if (!codeTimer.isLatest(attempt)) return;

    if (result.ok) {
      codeTimer.start(email);
      setValue('code', '');
      clearErrors(['emailId', 'code']);
      return;
    }

    if (result.status === 400) {
      setError('emailId', { message: MESSAGE.checkEmail });
    } else if (result.status === 429 && result.message) {
      setError('emailId', { message: result.message });
    } else {
      toast.error(MESSAGE.sendFailed);
    }
  };

  const onSubmit = async (values: z.output<typeof ResetPasswordSchema>) => {
    if (codeTimer.expired) {
      setError('code', { message: MESSAGE.codeExpired });
      return;
    }

    setSubmitting(true);
    const result = await resetPassword(toResetPasswordRequest(values)).catch(resetFailed);
    setSubmitting(false);

    if (result.ok) {
      setDone(true);
      return;
    }

    if (result.status === 429 && result.message) {
      toast.error(result.message);
    } else if (result.status === 404) {
      setError('code', { message: MESSAGE.codeExpired });
    } else if (result.status === 400 && result.step === 'verify') {
      setError('code', { message: MESSAGE.codeMismatch });
    } else if (result.status === 400) {
      setError('password', { message: MESSAGE.samePassword });
    } else {
      toast.error(MESSAGE.resetFailed);
    }
  };

  if (done) {
    return <ResetPasswordDonePage clientUrl={clientUrl} />;
  }

  return (
    <AuthWindow title="비밀번호 초기화">
      <form
        noValidate
        className="flex flex-col gap-4"
        onSubmit={(event) => void handleSubmit(onSubmit)(event)}
      >
        <div className="flex flex-col gap-2">
          <TextField
            {...register('emailId', {
              // 코드는 보낸 이메일에 묶인다. 이메일을 고치면 코드를 다시 받게 한다.
              // 보내는 중이었다면 그 응답도 버린다.
              onChange: () => {
                const wasSent = codeTimer.sent;
                codeTimer.reset();
                if (!wasSent) return;
                setValue('code', '');
                clearErrors('code');
              },
            })}
            type="text"
            autoComplete="username"
            aria-label="이메일 아이디"
            placeholder="이메일 아이디를 입력하세요"
            suffix={SCHOOL_EMAIL_DOMAIN}
            hint={codeTimer.sent ? MESSAGE.codeSent : undefined}
            error={errors.emailId?.message}
            action={
              <Button
                variant="secondary"
                className="w-20"
                disabled={!emailFilled || sending || submitting}
                onClick={() => void sendCode()}
              >
                {codeTimer.sent ? '재전송' : '코드 전송'}
              </Button>
            }
          />
          <TextField
            {...register('code')}
            type="text"
            inputMode="numeric"
            autoComplete="one-time-code"
            maxLength={CODE_LENGTH}
            aria-label="인증 코드"
            placeholder={codeTimer.sent ? '메일로 받은 코드를 입력하세요' : '코드를 전송하세요'}
            // 재전송을 기다리는 동안에는 코드를 입력하지 못하게 잠근다.
            disabled={!codeTimer.sent || sending}
            trailing={codeTimer.sent ? formatRemainingTime(codeTimer.remainingSeconds) : undefined}
            error={errors.code?.message}
          />
          <TextField
            {...register('password')}
            type="password"
            autoComplete="new-password"
            aria-label="새 비밀번호"
            placeholder="새 비밀번호를 입력하세요"
            error={errors.password?.message}
          />
          <TextField
            {...register('passwordConfirm')}
            type="password"
            autoComplete="new-password"
            aria-label="새 비밀번호 확인"
            placeholder="새 비밀번호를 한 번 더 입력하세요"
            error={errors.passwordConfirm?.message}
          />
        </div>
        <div className="flex flex-col items-start gap-4">
          {/* 재전송과 비밀번호 변경이 같은 코드를 두고 동시에 돌지 않게 서로 막는다. */}
          <Button type="submit" className="w-full" disabled={!filled || submitting || sending}>
            {submitting ? '바꾸는 중…' : '비밀번호 바꾸기'}
          </Button>
          <TextButton type="button" onClick={() => closeWindow(clientUrl)}>
            로그인으로 돌아가기
          </TextButton>
        </div>
      </form>
    </AuthWindow>
  );
};
