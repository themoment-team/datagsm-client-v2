import { toast } from '@datagsm/core/shared/ui/toast';
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';

import { resetPassword, sendResetPasswordCode } from '../api/resetPasswordActions';
import { ResetPasswordScreen } from './ResetPasswordScreen';

vi.mock('../api/resetPasswordActions', () => ({
  sendResetPasswordCode: vi.fn(),
  resetPassword: vi.fn(),
}));
vi.mock('@datagsm/core/shared/ui/toast', () => ({ toast: { error: vi.fn() } }));

const sendMock = vi.mocked(sendResetPasswordCode);
const resetMock = vi.mocked(resetPassword);

afterEach(() => {
  vi.resetAllMocks();
  vi.useRealTimers();
});

const textbox = (name: string) => screen.getByRole('textbox', { name });
const type = (element: HTMLElement, value: string) =>
  fireEvent.change(element, { target: { value } });

const sendCode = async () => {
  sendMock.mockResolvedValueOnce({ ok: true });
  type(textbox('이메일 아이디'), 's25008');
  fireEvent.click(screen.getByRole('button', { name: '코드 전송' }));
  await screen.findByRole('button', { name: '재전송' });
};

const fillAndSubmit = (password = 'password1') => {
  type(textbox('인증 코드'), '25095814');
  type(screen.getByLabelText('새 비밀번호'), password);
  type(screen.getByLabelText('새 비밀번호 확인'), password);
  fireEvent.click(screen.getByRole('button', { name: '비밀번호 바꾸기' }));
};

it('처음에는 코드 칸을 잠그고, 코드를 보내면 안내와 남은 시간을 보인다', async () => {
  render(<ResetPasswordScreen clientUrl="https://datagsm.kr" />);

  expect(screen.getByRole('heading', { level: 1, name: '비밀번호 초기화' })).toBeInTheDocument();
  expect(textbox('인증 코드')).toBeDisabled();
  expect(screen.getByRole('button', { name: '코드 전송' })).toBeDisabled();
  expect(screen.getByRole('button', { name: '비밀번호 바꾸기' })).toBeDisabled();

  await sendCode();

  expect(sendMock).toHaveBeenCalledWith('s25008@gsm.hs.kr');
  expect(screen.getByText('인증 코드를 보냈습니다. 메일함을 확인하세요')).toBeInTheDocument();
  expect(textbox('인증 코드')).toBeEnabled();
  expect(screen.getByText('05:00')).toBeInTheDocument();
});

it('네 칸을 모두 채워야 비밀번호 바꾸기를 켜고, 하나라도 비우면 다시 막는다', async () => {
  render(<ResetPasswordScreen clientUrl="https://datagsm.kr" />);
  const submitButton = () => screen.getByRole('button', { name: '비밀번호 바꾸기' });
  await sendCode();

  type(textbox('인증 코드'), '25095814');
  type(screen.getByLabelText('새 비밀번호'), 'password1');
  expect(submitButton()).toBeDisabled();

  type(screen.getByLabelText('새 비밀번호 확인'), 'password1');
  expect(submitButton()).toBeEnabled();

  type(textbox('인증 코드'), '   ');
  expect(submitButton()).toBeDisabled();
});

it('형식이 틀린 칸은 비밀번호 바꾸기를 막지 않고, 누르면 칸 아래에 알린다', async () => {
  render(<ResetPasswordScreen clientUrl="https://datagsm.kr" />);
  await sendCode();

  type(textbox('인증 코드'), '1234');
  type(screen.getByLabelText('새 비밀번호'), 'password1');
  type(screen.getByLabelText('새 비밀번호 확인'), 'password2');
  fireEvent.click(screen.getByRole('button', { name: '비밀번호 바꾸기' }));

  expect(await screen.findByText('인증 코드는 8자리입니다')).toBeInTheDocument();
  expect(screen.getByText('비밀번호가 일치하지 않습니다')).toBeInTheDocument();
  expect(resetMock).not.toHaveBeenCalled();
});

it('비밀번호를 바꾸면 완료 화면으로 바꾼다', async () => {
  resetMock.mockResolvedValueOnce({ ok: true });
  render(<ResetPasswordScreen clientUrl="https://datagsm.kr" />);
  await sendCode();

  fillAndSubmit();

  expect(await screen.findByRole('heading', { name: '비밀번호를 바꿨습니다' })).toBeInTheDocument();
  expect(resetMock).toHaveBeenCalledWith({
    email: 's25008@gsm.hs.kr',
    code: '25095814',
    newPassword: 'password1',
  });
  expect(screen.getByRole('button', { name: '로그인하기' })).toBeInTheDocument();
});

it.each([
  [{ status: 400, step: 'verify' }, '인증 코드가 일치하지 않습니다'],
  [{ status: 404, step: 'verify' }, '인증 시간이 지났습니다. 코드를 다시 받으세요'],
  [{ status: 400, step: 'change' }, '이전 비밀번호와 같습니다. 다른 비밀번호를 입력하세요'],
] as const)('실패(%o)는 "%s"를 칸에 알린다', async (failure, message) => {
  resetMock.mockResolvedValueOnce({ ok: false, message: '', ...failure });
  render(<ResetPasswordScreen clientUrl="https://datagsm.kr" />);
  await sendCode();

  fillAndSubmit();

  expect(await screen.findByText(message)).toBeInTheDocument();
});

it('요청 횟수를 넘기면 서버 문구를 토스트로 보인다', async () => {
  resetMock.mockResolvedValueOnce({
    ok: false,
    status: 429,
    message: '요청 횟수를 초과했습니다. 60초 후에 다시 시도해주세요.',
    step: 'verify',
  });
  render(<ResetPasswordScreen clientUrl="https://datagsm.kr" />);
  await sendCode();

  fillAndSubmit();

  await waitFor(() =>
    expect(toast.error).toHaveBeenCalledWith(
      '요청 횟수를 초과했습니다. 60초 후에 다시 시도해주세요.',
    ),
  );
});

it('5분이 지나면 코드를 다시 받으라고 알리고 보내지 않는다', async () => {
  vi.useFakeTimers({ shouldAdvanceTime: true });
  render(<ResetPasswordScreen clientUrl="https://datagsm.kr" />);
  await sendCode();

  await act(() => vi.advanceTimersByTimeAsync(300_000));
  expect(screen.getByText('인증 시간이 지났습니다. 코드를 다시 받으세요')).toBeInTheDocument();

  fillAndSubmit();

  await waitFor(() =>
    expect(screen.getByText('인증 시간이 지났습니다. 코드를 다시 받으세요')).toBeInTheDocument(),
  );
  expect(resetMock).not.toHaveBeenCalled();
});

it('코드를 보내지 못하면 토스트로 알린다', async () => {
  sendMock.mockResolvedValueOnce({ ok: false, status: 500, message: '' });
  render(<ResetPasswordScreen clientUrl="https://datagsm.kr" />);

  type(textbox('이메일 아이디'), 's25008');
  fireEvent.click(screen.getByRole('button', { name: '코드 전송' }));

  await waitFor(() =>
    expect(toast.error).toHaveBeenCalledWith(
      '인증 코드를 보내지 못했습니다. 잠시 뒤 다시 시도하세요',
    ),
  );
});

it('코드를 보내는 동안 이메일을 고치면 늦게 온 발송 응답을 새 이메일에 적용하지 않는다', async () => {
  let resolveSend!: (value: { ok: true }) => void;
  sendMock.mockReturnValueOnce(
    new Promise((resolve) => {
      resolveSend = resolve;
    }),
  );
  render(<ResetPasswordScreen clientUrl="https://datagsm.kr" />);

  type(textbox('이메일 아이디'), 's25008');
  fireEvent.click(screen.getByRole('button', { name: '코드 전송' }));
  await waitFor(() => expect(sendMock).toHaveBeenCalledWith('s25008@gsm.hs.kr'));
  type(textbox('이메일 아이디'), 's25009');

  await act(async () => {
    resolveSend({ ok: true });
    await Promise.resolve();
  });

  expect(screen.getByRole('button', { name: '코드 전송' })).toBeEnabled();
  expect(screen.queryByText('인증 코드를 보냈습니다. 메일함을 확인하세요')).not.toBeInTheDocument();
  expect(textbox('인증 코드')).toBeDisabled();
});

it('재전송을 기다리는 동안에는 코드 입력과 비밀번호 바꾸기를 막는다', async () => {
  render(<ResetPasswordScreen clientUrl="https://datagsm.kr" />);
  await sendCode();
  type(screen.getByLabelText('새 비밀번호'), 'password1');
  type(screen.getByLabelText('새 비밀번호 확인'), 'password1');
  type(textbox('인증 코드'), '25095814');

  let resolveResend!: (value: { ok: true }) => void;
  sendMock.mockReturnValueOnce(
    new Promise((resolve) => {
      resolveResend = resolve;
    }),
  );
  fireEvent.click(screen.getByRole('button', { name: '재전송' }));

  await waitFor(() =>
    expect(screen.getByRole('button', { name: '비밀번호 바꾸기' })).toBeDisabled(),
  );
  expect(textbox('인증 코드')).toBeDisabled();

  await act(async () => {
    resolveResend({ ok: true });
    await Promise.resolve();
  });
  // 재전송하면 코드 칸을 비우므로 새 코드를 넣어야 다시 켜진다.
  expect(textbox('인증 코드')).toHaveValue('');
  type(textbox('인증 코드'), '25095815');
  expect(screen.getByRole('button', { name: '비밀번호 바꾸기' })).toBeEnabled();
});

it('비밀번호를 바꾸는 동안에는 재전송을 막는다', async () => {
  let resolveReset!: (value: { ok: true }) => void;
  resetMock.mockReturnValueOnce(
    new Promise((resolve) => {
      resolveReset = resolve;
    }),
  );
  render(<ResetPasswordScreen clientUrl="https://datagsm.kr" />);
  await sendCode();

  fillAndSubmit();

  await waitFor(() => expect(screen.getByRole('button', { name: '바꾸는 중…' })).toBeDisabled());
  expect(screen.getByRole('button', { name: '재전송' })).toBeDisabled();

  await act(async () => {
    resolveReset({ ok: true });
    await Promise.resolve();
  });
});

it('이메일 전체를 붙여 넣어도 도메인을 한 번만 붙여 코드를 보낸다', async () => {
  sendMock.mockResolvedValueOnce({ ok: true });
  render(<ResetPasswordScreen clientUrl="https://datagsm.kr" />);

  type(textbox('이메일 아이디'), 's25008@gsm.hs.kr');
  fireEvent.click(screen.getByRole('button', { name: '코드 전송' }));

  await screen.findByRole('button', { name: '재전송' });
  expect(sendMock).toHaveBeenCalledWith('s25008@gsm.hs.kr');
});
