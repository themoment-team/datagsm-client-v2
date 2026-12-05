import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';

import { submitLogin } from '../api/submitLogin';
import { LoginScreen } from './LoginScreen';

vi.mock('../api/submitLogin', () => ({ submitLogin: vi.fn() }));

const submitLoginMock = vi.mocked(submitLogin);
const assignMock = vi.fn();

beforeEach(() => {
  vi.stubGlobal('location', { ...window.location, assign: assignMock });
});

afterEach(() => {
  submitLoginMock.mockReset();
  assignMock.mockReset();
  vi.unstubAllGlobals();
  vi.useRealTimers();
});

const renderScreen = (initialRemainingSeconds = 600) =>
  render(
    <LoginScreen
      token="state-token"
      clientName="급식 알리미"
      scopes={[{ id: 'datagsm:account_read', label: '계정 정보 읽기' }]}
      initialRemainingSeconds={initialRemainingSeconds}
    />,
  );

const fillAndSubmit = () => {
  fireEvent.change(screen.getByRole('textbox', { name: '이메일 아이디' }), {
    target: { value: 's24001' },
  });
  fireEvent.change(screen.getByLabelText('비밀번호'), { target: { value: 'password1' } });
  fireEvent.click(screen.getByRole('button', { name: '로그인' }));
};

it('로그인에 성공하면 받은 주소로 이동한다', async () => {
  submitLoginMock.mockResolvedValueOnce({
    ok: true,
    redirectUrl: 'https://oauth.example.com/next',
  });
  renderScreen();

  fillAndSubmit();

  await waitFor(() => expect(assignMock).toHaveBeenCalledWith('https://oauth.example.com/next'));
  expect(submitLoginMock).toHaveBeenCalledWith('state-token', {
    email: 's24001@gsm.hs.kr',
    password: 'password1',
  });
  expect(screen.getByRole('button', { name: '로그인하는 중…' })).toBeDisabled();
});

it('이메일·비밀번호가 틀리면 오류 문구를 보이고 다시 제출할 수 있다', async () => {
  submitLoginMock.mockResolvedValueOnce({ ok: false, reason: 'invalid-credentials' });
  renderScreen();

  fillAndSubmit();

  expect(await screen.findByText('이메일 또는 비밀번호가 일치하지 않습니다')).toBeInTheDocument();
  expect(screen.getByRole('button', { name: '로그인' })).toBeEnabled();
});

it('Server Function 호출이 실패해도 오류 문구를 보인다', async () => {
  submitLoginMock.mockRejectedValueOnce(new Error('network'));
  renderScreen();

  fillAndSubmit();

  expect(
    await screen.findByText('로그인하지 못했습니다. 잠시 뒤 다시 시도하세요'),
  ).toBeInTheDocument();
});

it('서버가 토큰 만료를 알리면 만료 화면으로 바꾼다', async () => {
  submitLoginMock.mockResolvedValueOnce({ ok: false, reason: 'expired' });
  renderScreen();

  fillAndSubmit();

  expect(
    await screen.findByRole('heading', { name: '인증 세션이 만료되었습니다' }),
  ).toBeInTheDocument();
});

it('남은 시간이 0이 되면 만료 화면으로 바꾼다', async () => {
  vi.useFakeTimers();
  renderScreen(2);

  expect(screen.getByText('세션 만료까지 00:02')).toBeInTheDocument();

  await act(() => vi.advanceTimersByTimeAsync(2000));

  expect(screen.getByRole('heading', { name: '인증 세션이 만료되었습니다' })).toBeInTheDocument();
});
