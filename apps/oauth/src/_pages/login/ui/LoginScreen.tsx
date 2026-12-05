'use client';

import { useEffect, useState } from 'react';

import { toast } from '@datagsm/core/shared/ui/toast';

import type { Scope } from '@/entities/scope';

import {
  type DataEditRequirementsResult,
  getDataEditRequirements,
} from '../api/getDataEditRequirements';
import { type LoginFailure, type LoginResult, submitLogin } from '../api/submitLogin';
import {
  DATA_EDIT_STEPS,
  type DataEditField,
  type DataEditFieldName,
  type DataEditValues,
  toDataEditPayload,
} from '../model/dataEdit';
import type { LoginRequest } from '../model/loginSchema';
import { DataEditPage } from './DataEditPage';
import { LoginExpiredPage } from './LoginExpiredPage';
import { LoginPage } from './LoginPage';

const LOGIN_ERROR_MESSAGE: Partial<Record<LoginFailure, string>> = {
  'invalid-credentials': '이메일 또는 비밀번호가 일치하지 않습니다',
  'pending-approval': '승인 대기 중인 계정입니다. 관리자 승인 후 로그인할 수 있습니다',
  'too-many-attempts': '로그인 시도 횟수를 초과했습니다. 잠시 뒤 다시 시도하세요',
};

const DEFAULT_LOGIN_ERROR = '로그인하지 못했습니다. 잠시 뒤 다시 시도하세요';

const REQUIREMENTS_ERROR_MESSAGE: Record<
  Extract<DataEditRequirementsResult, { ok: false }>['reason'],
  string
> = {
  unsupported: '이 화면에서 바꿀 수 없는 정보 변경 요청입니다. 관리자에게 문의하세요',
  'too-many-attempts': LOGIN_ERROR_MESSAGE['too-many-attempts']!,
  unavailable: '정보 변경 항목을 불러오지 못했습니다. 잠시 뒤 다시 시도하세요',
};

const failed = (): LoginResult => ({ ok: false, reason: 'unavailable' });

// 요청받은 항목을 Figma의 두 단계(입력칸, 동아리 선택)로 나눈다. 항목이 없는 단계는 뺀다.
const toSteps = (fields: DataEditField[]) =>
  DATA_EDIT_STEPS.map((names) =>
    names.flatMap((name) => fields.filter((field) => field.name === name)),
  ).filter((step) => step.length > 0);

interface DataEditState {
  // 정보 변경 값을 실어 로그인을 다시 보내야 해서 비밀번호를 메모리에만 들고 간다. 새로고침하면 로그인부터 다시 한다.
  credentials: LoginRequest;
  steps: DataEditField[][];
  stepIndex: number;
  values: DataEditValues;
  fieldErrors?: Partial<Record<DataEditFieldName, string>>;
}

interface LoginScreenProps {
  token: string;
  clientName: string;
  scopes: Scope[];
  initialRemainingSeconds: number;
}

// 로그인 화면의 상태(남은 시간, 제출, 오류)를 갖고 LoginPage를 그린다.
// 관리자가 정보 변경을 요청한 학생(로그인 422)은 정보 변경 창(DataEditPage)으로 넘겨 값을 받은 뒤 로그인을 다시 보낸다.
// 남은 시간이 0이 되거나 서버가 토큰 만료를 알리면 어느 단계든 만료 화면으로 바꾼다.
export const LoginScreen = ({
  token,
  clientName,
  scopes,
  initialRemainingSeconds,
}: LoginScreenProps) => {
  const [remainingSeconds, setRemainingSeconds] = useState(initialRemainingSeconds);
  const [expiredByServer, setExpiredByServer] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string>();
  const [dataEdit, setDataEdit] = useState<DataEditState | null>(null);

  // 백그라운드 탭에서는 타이머가 늦게 돌므로 1초씩 빼지 않고 시작 시각부터 지난 시간으로 계산한다.
  useEffect(() => {
    const startedAt = Date.now();
    const timer = setInterval(() => {
      const elapsedSeconds = Math.floor((Date.now() - startedAt) / 1000);
      setRemainingSeconds(Math.max(0, initialRemainingSeconds - elapsedSeconds));
    }, 1000);

    return () => clearInterval(timer);
  }, [initialRemainingSeconds]);

  // 성공하면 페이지를 떠나므로 submitting을 끄지 않는다. 버튼이 다시 눌리지 않게 막아 둔다.
  const leave = (redirectUrl: string) => window.location.assign(redirectUrl);

  const backToLogin = (message: string) => {
    setDataEdit(null);
    setError(message);
  };

  const startDataEdit = async (credentials: LoginRequest) => {
    const requirements = await getDataEditRequirements(credentials).catch(
      (): DataEditRequirementsResult => ({ ok: false, reason: 'unavailable' }),
    );

    if (!requirements.ok) {
      setError(REQUIREMENTS_ERROR_MESSAGE[requirements.reason]);
      return;
    }

    setDataEdit({ credentials, steps: toSteps(requirements.fields), stepIndex: 0, values: {} });
  };

  const handleLogin = async (values: LoginRequest) => {
    setSubmitting(true);
    setError(undefined);

    // Server Function 호출 자체가 실패하는 경우(네트워크 끊김, 배포 교체)도 다시 시도할 수 있게 한다.
    const result = await submitLogin(token, values).catch(failed);

    if (result.ok) {
      leave(result.redirectUrl);
      return;
    }

    if (result.reason === 'expired') {
      setExpiredByServer(true);
    } else if (result.reason === 'data-edit-required') {
      await startDataEdit(values);
    } else {
      setError(LOGIN_ERROR_MESSAGE[result.reason] ?? DEFAULT_LOGIN_ERROR);
    }

    setSubmitting(false);
  };

  const handleDataEditSave = async (state: DataEditState, values: DataEditValues) => {
    setSubmitting(true);

    const result = await submitLogin(token, state.credentials, toDataEditPayload(values)).catch(
      failed,
    );

    if (result.ok) {
      leave(result.redirectUrl);
      return;
    }

    setSubmitting(false);

    switch (result.reason) {
      case 'expired':
        setExpiredByServer(true);
        return;
      case 'student-number-taken': {
        // 학번 칸이 있는 단계로 돌아가 그 칸에 알린다.
        const stepIndex = state.steps.findIndex((step) =>
          step.some(({ name }) => name === 'STUDENT_NUMBER'),
        );
        setDataEdit({
          ...state,
          stepIndex,
          values,
          fieldErrors: { STUDENT_NUMBER: '이미 등록된 학번입니다' },
        });
        return;
      }
      case 'invalid-data-edit':
        toast.error('입력한 정보를 저장하지 못했습니다. 값을 확인하고 다시 시도하세요');
        return;
      // 입력하는 동안 관리자가 요청 항목을 바꿨거나 비밀번호가 바뀌었다. 처음부터 다시 한다.
      case 'data-edit-required':
        backToLogin('정보 변경 요청이 바뀌었습니다. 다시 로그인하세요');
        return;
      case 'invalid-credentials':
        backToLogin(LOGIN_ERROR_MESSAGE['invalid-credentials']!);
        return;
      default:
        toast.error(LOGIN_ERROR_MESSAGE[result.reason] ?? DEFAULT_LOGIN_ERROR);
    }
  };

  const handleDataEditStep = (state: DataEditState, stepValues: DataEditValues) => {
    const values = { ...state.values, ...stepValues };

    if (state.stepIndex < state.steps.length - 1) {
      setDataEdit({ ...state, stepIndex: state.stepIndex + 1, values, fieldErrors: undefined });
      return;
    }

    void handleDataEditSave(state, values);
  };

  if (expiredByServer || remainingSeconds === 0) {
    return <LoginExpiredPage />;
  }

  if (dataEdit) {
    const isLastStep = dataEdit.stepIndex === dataEdit.steps.length - 1;

    return (
      <DataEditPage
        // 단계마다 폼을 새로 만든다. 같은 단계로 돌아올 때(학번 중복)도 입력값을 다시 채운다.
        key={`${dataEdit.stepIndex}-${dataEdit.fieldErrors ? 'error' : 'edit'}`}
        step={dataEdit.stepIndex + 1}
        totalSteps={dataEdit.steps.length}
        fields={dataEdit.steps[dataEdit.stepIndex]!}
        defaultValues={dataEdit.values}
        fieldErrors={dataEdit.fieldErrors}
        submitLabel={isLastStep ? '저장' : '다음'}
        submitting={submitting}
        onSubmit={(values) => handleDataEditStep(dataEdit, values)}
      />
    );
  }

  return (
    <LoginPage
      clientName={clientName}
      scopes={scopes}
      sessionRemainingSeconds={remainingSeconds}
      error={error}
      submitting={submitting}
      signUpHref="/signup"
      resetPasswordHref="/reset-password"
      onSubmit={(values) => void handleLogin(values)}
    />
  );
};
