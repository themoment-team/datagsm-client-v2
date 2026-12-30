'use client';

import { useId, useRef, useState } from 'react';

import { formatRemainingTime } from '@datagsm/core/entities/auth-session';
import { cn } from '@datagsm/core/shared/lib';
import { Button } from '@datagsm/core/shared/ui/button';
import { CheckboxOption } from '@datagsm/core/shared/ui/checkbox-option';
import { fieldBoxVariants, FormField } from '@datagsm/core/shared/ui/form-field';
import { WarningIcon } from '@datagsm/core/shared/ui/icon';
import { ScrollArea } from '@datagsm/core/shared/ui/scroll-area';
import { SelectField } from '@datagsm/core/shared/ui/select-field';
import { TextButton, TextLink } from '@datagsm/core/shared/ui/text-button';
import { TextField } from '@datagsm/core/shared/ui/text-field';
import { toast } from '@datagsm/core/shared/ui/toast';
import { zodResolver } from '@hookform/resolvers/zod';
import { flushSync } from 'react-dom';
import { useForm, useWatch } from 'react-hook-form';
import type { z } from 'zod';

import type { ActionResult } from '@/shared/api/index.server';
import { CODE_LENGTH, parseSchoolEmail, SCHOOL_EMAIL_DOMAIN, useCodeTimer } from '@/shared/lib';
import { AuthWindow } from '@/shared/ui/auth-window';

import { createAccount, sendSignUpCode, verifySignUpCode } from '../api/signUpActions';
import type { AgreementDocument } from '../model/agreementDocument';
import { PRIVACY_POLICY } from '../model/privacyPolicy';
import { SIGN_UP_AGREEMENTS } from '../model/signUpAgreements';
import {
  REQUIRED_AGREEMENTS,
  SIGN_UP_DEFAULT_VALUES,
  type SignUpAgreementName,
  type SignUpObjectType,
  STUDENT_SIGN_UP_SCHEMA,
  TEACHER_DEPARTMENTS,
  TEACHER_SIGN_UP_SCHEMA,
  toCreateAccountRequest,
} from '../model/signUpSchema';
import { usePendingVerify } from '../model/usePendingVerify';
import { AgreementPanel } from './AgreementPanel';
import { SignUpDonePage } from './SignUpDonePage';

const MESSAGE = {
  emailTaken: '이미 이 이메일로 가입한 계정이 있습니다',
  codeSent: '인증 코드를 보냈습니다. 메일함을 확인하세요',
  codeVerified: '인증되었습니다',
  codeMismatch: '인증 코드가 맞지 않습니다',
  codeExpired: '인증 시간이 지났습니다. 재전송을 누르세요',
  sendFailed: '인증 코드를 보내지 못했습니다. 잠시 뒤 다시 시도하세요',
  checkEmail: '이메일 아이디를 확인하세요',
  verifyFailed: '인증 코드를 확인하지 못했습니다. 코드를 다시 입력하세요',
  signUpFailed: '가입하지 못했습니다. 잠시 뒤 다시 시도하세요',
} as const;

const SCREEN = {
  STUDENT: {
    title: '회원가입',
    switchHref: '/signup/teacher',
    switchLabel: '선생님으로 가입하기',
    schema: STUDENT_SIGN_UP_SCHEMA,
  },
  TEACHER: {
    title: '선생님 회원가입',
    switchHref: '/signup',
    switchLabel: '학생으로 가입하기',
    schema: TEACHER_SIGN_UP_SCHEMA,
  },
} as const;

// Server Function 호출 자체가 실패해도(네트워크 끊김, 배포 교체) 화면이 멈추지 않게 실패 결과로 바꾼다.
const failed = (): ActionResult => ({ ok: false, status: 0, message: '' });

interface OpenDocument {
  document: AgreementDocument;
  // 동의받는 문서면 '동의합니다'를 누를 때 체크할 칸이다. 처리방침은 알리기만 해서 없다.
  agreement?: SignUpAgreementName;
  // 닫으면 포커스를 돌려줄, 창을 연 버튼이다.
  opener: HTMLButtonElement;
}

interface SignUpScreenProps {
  objectType: SignUpObjectType;
  clientUrl: string;
}

// Figma DataGSMv2 "회원가입 / 학생"·"회원가입 / 선생님"과 Flow 9(코드 전송 → 인증 → 동의 → 가입), 회원가입 케이스들이다.
// - 이메일: 아이디 + 고정 도메인 + '코드 전송'(보낸 뒤 '재전송'). 인증을 마치면 이메일·버튼·코드 칸을 잠근다.
// - 인증 코드: 보내기 전에는 잠겨 있고, 보낸 뒤 칸 오른쪽에 남은 시간을 센다. 8자리를 채우면 바로 확인한다(확인 버튼이 없다).
// - 동의: 이용약관, 개인정보 수집·이용, 제3자 제공(학생만)을 따로 받는다. 「개인정보 보호법」 제22조가 나눠 받으라고 정한다.
//   '전문 보기'는 회원가입 창 옆에(좁은 화면에서는 창 자리에) 그 문서를 띄우고, 창의 '동의합니다'를 누르면 그 칸만 체크된다.
// - 개인정보 처리방침: 동의받지 않고 볼 수만 있게 한다.
// - 가입하기: 필수 입력을 마치기 전에는 비활성(Flow 9 · 1~4)이다. 이메일 아이디·비밀번호·비밀번호 확인이 차 있고(앞뒤 공백 제외),
//   인증 코드 8자리, 필수 동의, 선생님은 성함·소속 부서까지다(소개는 선택). 형식과 확인 일치는 누른 뒤 칸마다 보인다.
//   인증 확인이 실패한 채 8자리가 남아 있으면 버튼이 켜지고, 누르면 확인을 다시 보낸다(onInvalidSubmit).
// - 코드 전송·재전송: 이메일 아이디가 비어 있으면 비활성이다.
export const SignUpScreen = ({ objectType, clientUrl }: SignUpScreenProps) => {
  const screen = SCREEN[objectType];
  const isTeacher = objectType === 'TEACHER';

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
    resolver: zodResolver(screen.schema),
    defaultValues: SIGN_UP_DEFAULT_VALUES,
  });
  const [emailId, code, verified, password, passwordConfirm, name, department] = useWatch({
    control,
    name: ['emailId', 'code', 'verified', 'password', 'passwordConfirm', 'name', 'department'],
  });
  const agreements = useWatch({ control, name: REQUIRED_AGREEMENTS[objectType] });
  const emailFilled = emailId.trim() !== '';
  const filled =
    emailFilled &&
    code.trim().length === CODE_LENGTH &&
    [password, passwordConfirm, ...(isTeacher ? [name, department] : [])].every(
      (value) => value.trim() !== '',
    ) &&
    agreements.every(Boolean);

  const [sending, setSending] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [openDocument, setOpenDocument] = useState<OpenDocument | null>(null);
  const panelId = useId();
  const panelTitleRef = useRef<HTMLHeadingElement>(null);
  const [done, setDone] = useState(false);

  const codeTimer = useCodeTimer({
    paused: verified,
    onExpire: () => setError('code', { message: MESSAGE.codeExpired }),
  });

  const pendingVerify = usePendingVerify();

  const currentEmail = () => parseSchoolEmail(getValues('emailId'));

  const unverify = (message: string) => {
    setValue('verified', false);
    setError('code', { message });
  };

  const sendCode = async () => {
    if (!(await trigger('emailId'))) return;

    const email = currentEmail();
    const attempt = codeTimer.beginAttempt();
    setSending(true);
    const result = await sendSignUpCode(email).catch(failed);
    setSending(false);

    // 기다리는 동안 이메일을 고쳤으면 이 응답은 다른 이메일의 것이라 버린다.
    if (!codeTimer.isLatest(attempt)) return;

    if (result.ok) {
      codeTimer.start(email);
      // 새 코드를 보냈으니 앞선 코드로 마친 인증은 쓸 수 없다.
      setValue('verified', false);
      setValue('code', '');
      clearErrors(['emailId', 'code']);
      return;
    }

    if (result.status === 409) {
      setError('emailId', { message: MESSAGE.emailTaken });
    } else if (result.status === 400) {
      // gsm.hs.kr이 아니거나 형식이 틀린 이메일이다. 다시 눌러도 같으니 칸에 알린다(비밀번호 초기화와 같다).
      setError('emailId', { message: MESSAGE.checkEmail });
    } else if (result.status === 429 && result.message) {
      setError('emailId', { message: result.message });
    } else {
      toast.error(MESSAGE.sendFailed);
    }
  };

  const verifyCode = async (code: string) => {
    // 코드는 보낸 이메일에 묶여 있으므로 그 이메일로 확인한다.
    const email = codeTimer.sentTo;
    if (email === null) return;
    const attempt = codeTimer.currentAttempt();
    // 같은 회차의 같은 코드를 이미 확인하는 중이면(자동 확인 중 '가입하기' 등) 그 결과를 기다린다.
    const finish = pendingVerify.begin(code, attempt);
    if (finish === null) return;
    const result = await verifySignUpCode(email, code).catch(failed);
    finish();

    // 확인을 기다리는 동안 코드를 고쳤거나, 이메일을 고쳤거나, 코드를 다시 보냈으면 이 결과는 버린다.
    if (getValues('code') !== code || !codeTimer.isLatest(attempt)) return;

    if (result.ok) {
      setValue('verified', true);
      clearErrors('code');
      return;
    }

    if (result.status === 400) {
      setError('code', { message: MESSAGE.codeMismatch });
    } else if (result.status === 404) {
      setError('code', { message: MESSAGE.codeExpired });
    } else if (result.status === 429 && result.message) {
      setError('code', { message: result.message });
    } else {
      // 네트워크·서버 오류다. 코드 칸에 8자리가 남아 있으면 다시 확인되지 않으므로 칸에 알린다.
      // '가입하기'를 누르면 한 번 더 확인한다(onInvalidSubmit).
      setError('code', { message: MESSAGE.verifyFailed });
    }
  };

  const codeField = register('code', {
    onChange: (event: { target: { value: string } }) => {
      const code = event.target.value;
      // 재전송을 기다리는 동안에는 확인하지 않는다. 그 확인이 새 발송과 같은 시도로 묶이기 때문이다.
      // 공백만 붙여 넣은 값은 확인하지 않는다. 칸이 8자리로 잘리므로 앞뒤 공백을 빼고 8자리면 그대로 보낸 값과 같다.
      if (code.trim().length === CODE_LENGTH && !codeTimer.expired && !sending) {
        void verifyCode(code);
      }
    },
  });

  // 코드 확인이 실패해 8자리가 남은 채 '가입하기'를 누르면 확인을 다시 보낸다. 성공하면 인증 오류가 지워진다.
  const onInvalidSubmit = () => {
    const code = getValues('code');
    if (getValues('verified') || code.trim().length !== CODE_LENGTH) return;
    if (!codeTimer.sent || codeTimer.expired || sending) return;
    void verifyCode(code);
  };

  // 문서 창을 열면 포커스를 창 제목으로, 닫으면 창을 연 버튼으로 옮긴다.
  // 좁은 화면에서는 창과 폼이 서로 자리를 바꿔 숨겨지므로, 보이는 상태를 먼저 그린 뒤(flushSync) 옮긴다.
  const showDocument = (next: OpenDocument) => {
    flushSync(() => setOpenDocument(next));
    panelTitleRef.current?.focus();
  };

  const closeDocument = () => {
    flushSync(() => setOpenDocument(null));
    openDocument?.opener.focus();
  };

  const agree = (agreement: SignUpAgreementName) => {
    setValue(agreement, true, { shouldValidate: true });
    closeDocument();
  };

  // 문서를 여는 버튼과 창을 잇는 속성이다. 지금 이 문서가 열려 있을 때만 창을 가리킨다.
  const disclosureProps = (document: AgreementDocument) => {
    const expanded = openDocument?.document === document;
    return { 'aria-expanded': expanded, 'aria-controls': expanded ? panelId : undefined };
  };

  const onSubmit = async (values: z.output<typeof STUDENT_SIGN_UP_SCHEMA>) => {
    setSubmitting(true);
    const result = await createAccount(toCreateAccountRequest(objectType, values)).catch(failed);
    setSubmitting(false);

    if (result.ok) {
      setDone(true);
      return;
    }

    if (result.status === 409) {
      // 인증을 마쳐 잠긴 이메일·코드 칸을 풀어 다른 이메일로 다시 시작할 수 있게 한다.
      setValue('verified', false);
      codeTimer.reset();
      setValue('code', '');
      clearErrors('code');
      setError('emailId', { message: MESSAGE.emailTaken });
    } else if (result.status === 404) {
      // 인증한 뒤 5분이 지나 서버가 코드를 지웠다. 코드를 다시 받아야 한다.
      unverify(MESSAGE.codeExpired);
    } else if (result.status === 400) {
      // 다른 칸은 화면이 먼저 검증하므로 서버의 400은 코드 불일치다. 다시 눌러도 같으니 코드를 다시 확인하게 한다.
      unverify(MESSAGE.codeMismatch);
    } else if (result.status === 429 && result.message) {
      toast.error(result.message);
    } else {
      toast.error(MESSAGE.signUpFailed);
    }
  };

  if (done) {
    return <SignUpDonePage objectType={objectType} clientUrl={clientUrl} />;
  }

  const codeSent = codeTimer.sent;
  const openAgreement = openDocument?.agreement;

  return (
    <AuthWindow
      title={screen.title}
      aside={
        openDocument && (
          <AgreementPanel
            // 넓은 화면에서 다른 문서를 바로 열면 스크롤을 처음부터 시작하게 새로 그린다.
            key={openDocument.document.title}
            id={panelId}
            document={openDocument.document}
            titleRef={panelTitleRef}
            onClose={closeDocument}
            onAgree={openAgreement && (() => agree(openAgreement))}
          />
        )
      }
    >
      <form
        noValidate
        className="flex flex-col gap-4"
        onSubmit={(event) => void handleSubmit(onSubmit, onInvalidSubmit)(event)}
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
            disabled={verified}
            hint={codeSent && !verified ? MESSAGE.codeSent : undefined}
            error={errors.emailId?.message}
            action={
              <Button
                variant="secondary"
                className="w-20"
                disabled={!emailFilled || verified || sending || submitting}
                onClick={() => void sendCode()}
              >
                {codeSent ? '재전송' : '코드 전송'}
              </Button>
            }
          />
          <TextField
            {...codeField}
            type="text"
            inputMode="numeric"
            autoComplete="one-time-code"
            maxLength={CODE_LENGTH}
            aria-label="인증 코드"
            placeholder={codeSent ? '메일로 받은 코드를 입력하세요' : '코드를 전송하세요'}
            // 재전송을 기다리는 동안에는 코드를 입력·확인하지 못하게 잠근다.
            disabled={!codeSent || verified || sending}
            trailing={
              codeSent && !verified ? formatRemainingTime(codeTimer.remainingSeconds) : undefined
            }
            hint={verified ? MESSAGE.codeVerified : undefined}
            error={errors.code?.message}
          />
          <TextField
            {...register('password')}
            type="password"
            autoComplete="new-password"
            aria-label="비밀번호"
            placeholder="비밀번호를 입력하세요"
            error={errors.password?.message}
          />
          <TextField
            {...register('passwordConfirm')}
            type="password"
            autoComplete="new-password"
            aria-label="비밀번호 확인"
            placeholder="비밀번호를 한 번 더 입력하세요"
            error={errors.passwordConfirm?.message}
          />
          {isTeacher && (
            <>
              <TextField
                {...register('name')}
                type="text"
                autoComplete="name"
                maxLength={10}
                aria-label="성함"
                placeholder="성함을 입력하세요"
                error={errors.name?.message}
              />
              <SelectField
                {...register('department')}
                aria-label="소속 부서"
                placeholder="소속 부서를 고르세요"
                error={errors.department?.message}
              >
                {TEACHER_DEPARTMENTS.map(({ value, label }) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </SelectField>
              {/* Figma 설명 칸: 높이 74, 위아래 11(선 1 + 여백 10). 여러 줄 입력이라 TextField(input) 대신 textarea를 같은 선으로 그린다.
                  두 줄까지는 그대로 들어가고, 넘치면 textarea가 글만큼 늘어나(field-sizing) 바깥 ScrollArea가 디자인 스크롤바로 스크롤한다. */}
              <FormField error={errors.description?.message}>
                {(fieldControl) => (
                  <div
                    className={cn(
                      fieldBoxVariants({ invalid: Boolean(errors.description) }),
                      'h-18.5',
                    )}
                  >
                    <ScrollArea className="h-full" scrollbarInset="field">
                      <textarea
                        {...fieldControl}
                        {...register('description')}
                        rows={2}
                        maxLength={100}
                        aria-label="소개"
                        placeholder="학생에게 보일 소개를 입력하세요"
                        className="block field-sizing-content min-h-18 w-full resize-none bg-transparent px-4 py-2.5 text-body-16-regular text-foreground outline-none placeholder:text-foreground-muted"
                      />
                    </ScrollArea>
                  </div>
                )}
              </FormField>
            </>
          )}
        </div>
        <div className="flex flex-col gap-2">
          {SIGN_UP_AGREEMENTS[objectType].map(({ name, label, document }) => (
            <div key={name} className="flex flex-col gap-2">
              <div className="flex items-center gap-2">
                <CheckboxOption
                  {...register(name)}
                  padding="none"
                  label={label}
                  aria-invalid={errors[name] ? true : undefined}
                  className="flex-1"
                />
                <TextButton
                  aria-label={`${document.title} 전문 보기`}
                  {...disclosureProps(document)}
                  onClick={(event) =>
                    showDocument({ document, agreement: name, opener: event.currentTarget })
                  }
                >
                  전문 보기
                </TextButton>
              </div>
              {errors[name] && (
                <p role="alert" className="flex items-center gap-1 text-label-14 text-error">
                  <WarningIcon />
                  <span className="min-w-0 flex-1">{errors[name].message}</span>
                </p>
              )}
            </div>
          ))}
          <TextButton
            className="self-start"
            {...disclosureProps(PRIVACY_POLICY)}
            onClick={(event) =>
              showDocument({ document: PRIVACY_POLICY, opener: event.currentTarget })
            }
          >
            개인정보 처리방침 보기
          </TextButton>
        </div>
        <div className="flex flex-col items-start gap-4">
          {/* 재전송을 기다리는 동안에는 남은 코드를 다시 확인하지 않으므로(onInvalidSubmit) 함께 막는다. */}
          <Button type="submit" className="w-full" disabled={!filled || submitting || sending}>
            {submitting ? '가입하는 중…' : '가입하기'}
          </Button>
          <TextLink href={screen.switchHref}>{screen.switchLabel}</TextLink>
        </div>
      </form>
    </AuthWindow>
  );
};
