'use client';

import { type AnimationEvent, useState } from 'react';

import { SessionTimer } from '@datagsm/core/entities/auth-session';
import { Button } from '@datagsm/core/shared/ui/button';
import { Notice } from '@datagsm/core/shared/ui/notice';
import { TextLink } from '@datagsm/core/shared/ui/text-button';
import { AUTOFILL_ANIMATION, TextField } from '@datagsm/core/shared/ui/text-field';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm, useWatch } from 'react-hook-form';

import { SCHOOL_EMAIL_DOMAIN } from '@/shared/lib';

import { type LoginRequest, LoginSchema } from '../model/loginSchema';

export interface LoginFormProps {
  sessionRemainingSeconds: number;
  error?: string;
  // 칸 오류가 아닌 계정 상태 안내(예: 승인 대기). Figma "케이스 / 로그인 · 승인 대기 중인 계정"의 경고 안내다.
  notice?: string;
  submitting?: boolean;
  signUpHref: string;
  resetPasswordHref: string;
  onSubmit: (values: LoginRequest) => void;
  // 입력 검증에 걸려 보내지 않았을 때. 앞선 서버 오류·안내를 지워 새 입력 오류만 보이게 한다.
  onInvalidSubmit?: () => void;
}

// Figma "WF/OAuth modal"의 form(입력칸 두 개, 간격 8) → session → footer(전체폭 로그인 버튼, 글자 링크 두 개)다.
// 셋을 form 하나로 묶고 창과 같은 16 간격을 다시 준다.
// Error 상태(로그인 실패)는 Figma대로 비밀번호 칸에만 오류 선과 문구를 둔다. 빈 값 오류가 있으면 그 문구가 먼저다.
// notice가 있으면 입력칸 아래에 경고 안내(WF/Notice)를 둔다. 나중에 나타나는 안내라 role="alert"로 알린다.
// 로그인 버튼은 두 칸을 모두 채우기 전(앞뒤 공백 제외)과 제출 중(submitting)에 막는다. 형식 오류는 누른 뒤 칸 아래에 알린다.
// 예외로 브라우저가 저장된 계정을 자동 완성하면 값을 읽기 전이라도 채워진 것으로 보고 버튼을 켠다. 크롬은 페이지를 열 때 채운
// 비밀번호를 사용자가 페이지를 누르기 전까지 스크립트에 주지 않아(값이 '') 버튼이 꺼진 채로 보이기 때문이다. 누르는 순간 크롬이
// 값을 넘기며 변경 이벤트를 보내므로 제출에는 실제 값이 실린다. 사용자가 칸을 고치면 자동 완성 표시를 지우고 다시 값으로 판단한다.
// 제출 중에는 라벨도 바꾼다. 기본 제출 버튼이 disabled면 브라우저가 Enter 암시적 제출도 하지 않으므로(HTML 명세) 따로 막지 않는다.
export const LoginForm = ({
  sessionRemainingSeconds,
  error,
  notice,
  submitting = false,
  signUpHref,
  resetPasswordHref,
  onSubmit,
  onInvalidSubmit,
}: LoginFormProps) => {
  const {
    control,
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(LoginSchema),
    defaultValues: { emailId: '', password: '' },
  });
  const [emailId, password] = useWatch({ control, name: ['emailId', 'password'] });
  const [autofilled, setAutofilled] = useState(false);
  const filled = autofilled || (emailId.trim() !== '' && password.trim() !== '');

  const detectAutofill = (event: AnimationEvent<HTMLInputElement>) => {
    if (event.animationName === AUTOFILL_ANIMATION) setAutofilled(true);
  };
  const clearAutofill = () => setAutofilled(false);

  return (
    <form
      className="flex flex-col gap-4"
      onSubmit={(event) => void handleSubmit(onSubmit, onInvalidSubmit)(event)}
    >
      <div className="flex flex-col gap-2">
        <TextField
          {...register('emailId', { onChange: clearAutofill })}
          onAnimationStart={detectAutofill}
          type="text"
          autoComplete="username"
          aria-label="이메일 아이디"
          placeholder="이메일 아이디를 입력하세요"
          suffix={SCHOOL_EMAIL_DOMAIN}
          error={errors.emailId?.message}
        />
        <TextField
          {...register('password', { onChange: clearAutofill })}
          onAnimationStart={detectAutofill}
          type="password"
          autoComplete="current-password"
          aria-label="비밀번호"
          placeholder="비밀번호를 입력하세요"
          error={errors.password?.message ?? error}
        />
      </div>
      {notice && (
        <Notice kind="warning" role="alert">
          {notice}
        </Notice>
      )}
      <SessionTimer remainingSeconds={sessionRemainingSeconds} />
      <div className="flex flex-col gap-4">
        <Button type="submit" className="w-full" disabled={!filled || submitting}>
          {submitting ? '로그인하는 중…' : '로그인'}
        </Button>
        <div className="flex gap-4">
          {/* 새 탭으로 연다. 가입·재설정을 마친 화면이 "이 창을 닫고 원래 페이지에서 로그인하세요"로 이 탭에 돌아오게 한다. */}
          <TextLink href={signUpHref} target="_blank">
            회원가입
          </TextLink>
          <TextLink href={resetPasswordHref} target="_blank">
            비밀번호 찾기
          </TextLink>
        </div>
      </div>
    </form>
  );
};
