import { toast } from '@datagsm/core/shared/ui/toast';
import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';

import { createAccount, sendSignUpCode, verifySignUpCode } from '../api/signUpActions';
import { SignUpScreen } from './SignUpScreen';

vi.mock('../api/signUpActions', () => ({
  sendSignUpCode: vi.fn(),
  verifySignUpCode: vi.fn(),
  createAccount: vi.fn(),
}));
vi.mock('@datagsm/core/shared/ui/toast', () => ({ toast: { error: vi.fn() } }));

const sendMock = vi.mocked(sendSignUpCode);
const verifyMock = vi.mocked(verifySignUpCode);
const createMock = vi.mocked(createAccount);

afterEach(() => {
  vi.resetAllMocks();
  vi.useRealTimers();
});

const renderScreen = (objectType: 'STUDENT' | 'TEACHER' = 'STUDENT') =>
  render(<SignUpScreen objectType={objectType} clientUrl="https://datagsm.kr" />);

const textbox = (name: string) => screen.getByRole('textbox', { name });
const type = (element: HTMLElement, value: string) =>
  fireEvent.change(element, { target: { value } });

const sendCode = async () => {
  sendMock.mockResolvedValueOnce({ ok: true });
  type(textbox('이메일 아이디'), 's25008');
  fireEvent.click(screen.getByRole('button', { name: '코드 전송' }));
  await screen.findByRole('button', { name: '재전송' });
};

const verify = async () => {
  verifyMock.mockResolvedValueOnce({ ok: true });
  type(textbox('인증 코드'), '25095814');
  await screen.findByText('인증되었습니다');
};

const fillPasswordsAndAgree = () => {
  type(screen.getByLabelText('비밀번호'), 'password1');
  type(screen.getByLabelText('비밀번호 확인'), 'password1');
  fireEvent.click(screen.getByRole('checkbox', { name: '개인정보 처리방침에 동의합니다' }));
};

it('처음에는 코드 칸을 잠그고, 처리방침에 동의하기 전에는 가입하기를 막는다', () => {
  renderScreen();

  expect(screen.getByRole('heading', { level: 1, name: '회원가입' })).toBeInTheDocument();
  expect(textbox('인증 코드')).toBeDisabled();
  expect(textbox('인증 코드')).toHaveAttribute('placeholder', '코드를 전송하세요');
  expect(screen.getByRole('button', { name: '가입하기' })).toBeDisabled();
  expect(screen.getByRole('link', { name: '선생님으로 가입하기' })).toHaveAttribute(
    'href',
    '/signup/teacher',
  );
});

it('코드를 보내면 안내와 남은 시간을 보이고, 8자리를 채우면 바로 확인해 잠근다', async () => {
  renderScreen();

  await sendCode();

  expect(sendMock).toHaveBeenCalledWith('s25008@gsm.hs.kr');
  expect(screen.getByText('인증 코드를 보냈습니다. 메일함을 확인하세요')).toBeInTheDocument();
  expect(textbox('인증 코드')).toBeEnabled();
  expect(screen.getByText('05:00')).toBeInTheDocument();

  await verify();

  expect(verifyMock).toHaveBeenCalledWith('s25008@gsm.hs.kr', '25095814');
  expect(textbox('이메일 아이디')).toBeDisabled();
  expect(textbox('인증 코드')).toBeDisabled();
  expect(screen.getByRole('button', { name: '재전송' })).toBeDisabled();
  expect(screen.queryByText('05:00')).not.toBeInTheDocument();
});

it('이미 가입한 이메일이면 이메일 칸에 알린다', async () => {
  sendMock.mockResolvedValueOnce({ ok: false, status: 409, message: '' });
  renderScreen();

  type(textbox('이메일 아이디'), 's25008');
  fireEvent.click(screen.getByRole('button', { name: '코드 전송' }));

  expect(await screen.findByText('이미 이 이메일로 가입한 계정이 있습니다')).toBeInTheDocument();
  expect(textbox('이메일 아이디')).toHaveAttribute('aria-invalid', 'true');
});

it('코드를 보내지 못하면 토스트로 알린다', async () => {
  sendMock.mockResolvedValueOnce({ ok: false, status: 500, message: '' });
  renderScreen();

  type(textbox('이메일 아이디'), 's25008');
  fireEvent.click(screen.getByRole('button', { name: '코드 전송' }));

  await waitFor(() =>
    expect(toast.error).toHaveBeenCalledWith(
      '인증 코드를 보내지 못했습니다. 잠시 뒤 다시 시도하세요',
    ),
  );
});

it('코드가 틀리면 코드 칸에 알린다', async () => {
  renderScreen();
  await sendCode();

  verifyMock.mockResolvedValueOnce({ ok: false, status: 400, message: '' });
  type(textbox('인증 코드'), '11111111');

  expect(await screen.findByText('인증 코드가 맞지 않습니다')).toBeInTheDocument();
  expect(textbox('인증 코드')).toBeEnabled();
});

it('5분이 지나면 재전송하라고 알린다', async () => {
  vi.useFakeTimers({ shouldAdvanceTime: true });
  renderScreen();
  await sendCode();

  await act(() => vi.advanceTimersByTimeAsync(300_000));

  expect(screen.getByText('00:00')).toBeInTheDocument();
  expect(screen.getByText('인증 시간이 지났습니다. 재전송을 누르세요')).toBeInTheDocument();
});

it('인증하지 않고 가입하면 코드 칸에 알리고 보내지 않는다', async () => {
  renderScreen();
  type(textbox('이메일 아이디'), 's25008');
  fillPasswordsAndAgree();

  fireEvent.click(screen.getByRole('button', { name: '가입하기' }));

  expect(await screen.findByText('이메일 인증을 마치세요')).toBeInTheDocument();
  expect(createMock).not.toHaveBeenCalled();
});

it('모두 마치고 가입하면 완료 화면으로 바꾼다', async () => {
  createMock.mockResolvedValueOnce({ ok: true });
  renderScreen();
  await sendCode();
  await verify();
  fillPasswordsAndAgree();

  fireEvent.click(screen.getByRole('button', { name: '가입하기' }));

  expect(await screen.findByRole('heading', { name: '회원가입을 마쳤습니다' })).toBeInTheDocument();
  expect(createMock).toHaveBeenCalledWith({
    objectType: 'STUDENT',
    email: 's25008@gsm.hs.kr',
    password: 'password1',
    code: '25095814',
  });
  expect(screen.getByText('이 창을 닫고 원래 페이지에서 로그인하세요.')).toBeInTheDocument();
});

it('인증한 뒤 코드가 만료돼 가입이 404면 다시 인증하게 한다', async () => {
  createMock.mockResolvedValueOnce({ ok: false, status: 404, message: '' });
  renderScreen();
  await sendCode();
  await verify();
  fillPasswordsAndAgree();

  fireEvent.click(screen.getByRole('button', { name: '가입하기' }));

  expect(await screen.findByText('인증 시간이 지났습니다. 재전송을 누르세요')).toBeInTheDocument();
  expect(screen.getByRole('button', { name: '재전송' })).toBeEnabled();
});

it('전문 보기로 처리방침 창을 열고, 동의하면 체크하고 닫는다', () => {
  renderScreen();

  fireEvent.click(screen.getByRole('button', { name: '전문 보기' }));
  const panel = screen.getByRole('region', { name: '개인정보 처리방침' });
  expect(within(panel).getByText('1. 수집하는 개인정보')).toBeInTheDocument();

  fireEvent.click(within(panel).getByRole('button', { name: '동의합니다' }));

  expect(screen.queryByRole('region', { name: '개인정보 처리방침' })).not.toBeInTheDocument();
  expect(screen.getByRole('checkbox', { name: '개인정보 처리방침에 동의합니다' })).toBeChecked();
  expect(screen.getByRole('button', { name: '가입하기' })).toBeEnabled();
});

it('선생님은 성함·소속 부서·소개를 받아 함께 보낸다', async () => {
  createMock.mockResolvedValueOnce({ ok: true });
  renderScreen('TEACHER');

  expect(screen.getByRole('heading', { level: 1, name: '선생님 회원가입' })).toBeInTheDocument();
  await sendCode();
  await verify();
  fillPasswordsAndAgree();
  fireEvent.click(screen.getByRole('button', { name: '가입하기' }));
  expect(await screen.findByText('성함을 입력하세요')).toBeInTheDocument();
  expect(screen.getByText('소속 부서를 고르세요', { selector: 'span' })).toBeInTheDocument();

  type(textbox('성함'), '김선생');
  fireEvent.change(screen.getByRole('combobox', { name: '소속 부서' }), {
    target: { value: 'GRADE' },
  });
  type(textbox('소개'), '2학년 담임을 맡고 있습니다');
  fireEvent.click(screen.getByRole('button', { name: '가입하기' }));

  expect(
    await screen.findByRole('heading', { name: '가입 신청을 마쳤습니다' }),
  ).toBeInTheDocument();
  expect(createMock).toHaveBeenCalledWith({
    objectType: 'TEACHER',
    email: 's25008@gsm.hs.kr',
    password: 'password1',
    code: '25095814',
    name: '김선생',
    department: 'GRADE',
    description: '2학년 담임을 맡고 있습니다',
  });
});
