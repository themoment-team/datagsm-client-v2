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

const agreeCheckboxes = () => screen.getAllByRole('checkbox');
const checkbox = (name: string) => screen.getByRole('checkbox', { name });
const toggleAgreements = () => agreeCheckboxes().forEach((box) => fireEvent.click(box));
const COLLECTION_CHECKBOX = '[필수] 개인정보 수집·이용 동의';
const COLLECTION_BUTTON = '개인정보 수집·이용 동의 전문 보기';
const COLLECTION_PANEL = '개인정보 수집·이용 동의';
const signUpButton = () => screen.getByRole('button', { name: '가입하기' });

const fillPasswordsAndAgree = () => {
  type(screen.getByLabelText('비밀번호'), 'password1');
  type(screen.getByLabelText('비밀번호 확인'), 'password1');
  toggleAgreements();
};

it('처음에는 코드 칸을 잠그고, 코드 전송과 가입하기를 막는다', () => {
  renderScreen();

  expect(screen.getByRole('heading', { level: 1, name: '회원가입' })).toBeInTheDocument();
  expect(textbox('인증 코드')).toBeDisabled();
  expect(textbox('인증 코드')).toHaveAttribute('placeholder', '코드를 전송하세요');
  expect(screen.getByRole('button', { name: '코드 전송' })).toBeDisabled();
  expect(signUpButton()).toBeDisabled();
  expect(screen.getByRole('link', { name: '선생님으로 가입하기' })).toHaveAttribute(
    'href',
    '/signup/teacher',
  );
});

it('코드 전송은 이메일 아이디를 입력해야 켜고, 공백만 있으면 막는다', () => {
  renderScreen();

  type(textbox('이메일 아이디'), '   ');
  expect(screen.getByRole('button', { name: '코드 전송' })).toBeDisabled();

  type(textbox('이메일 아이디'), 's25008');
  expect(screen.getByRole('button', { name: '코드 전송' })).toBeEnabled();
});

it('필수 칸을 모두 채우고 동의해야 가입하기를 켜고, 하나라도 비우거나 동의를 풀면 다시 막는다', async () => {
  renderScreen();
  await sendCode();
  expect(signUpButton()).toBeDisabled();

  await verify();
  type(screen.getByLabelText('비밀번호'), 'password1');
  expect(signUpButton()).toBeDisabled();

  type(screen.getByLabelText('비밀번호 확인'), 'password1');
  expect(signUpButton()).toBeDisabled();

  toggleAgreements();
  expect(signUpButton()).toBeEnabled();

  // 셋 중 하나만 풀어도 막는다.
  for (const box of agreeCheckboxes()) {
    fireEvent.click(box);
    expect(signUpButton()).toBeDisabled();
    fireEvent.click(box);
    expect(signUpButton()).toBeEnabled();
  }

  type(screen.getByLabelText('비밀번호 확인'), '  ');
  expect(signUpButton()).toBeDisabled();
});

it('인증 코드를 8자리 채우기 전에는 가입하기를 막는다', async () => {
  renderScreen();
  await sendCode();
  fillPasswordsAndAgree();

  type(textbox('인증 코드'), '2509581');

  expect(signUpButton()).toBeDisabled();
  expect(verifyMock).not.toHaveBeenCalled();
});

it('형식이 틀린 칸은 가입하기를 막지 않고, 누르면 칸 아래에 알린다', async () => {
  renderScreen();
  await sendCode();
  await verify();
  type(screen.getByLabelText('비밀번호'), 'password');
  type(screen.getByLabelText('비밀번호 확인'), 'password2');
  toggleAgreements();
  expect(signUpButton()).toBeEnabled();

  fireEvent.click(signUpButton());

  expect(await screen.findByText('영문과 숫자를 섞어 8자 이상 입력하세요')).toBeInTheDocument();
  expect(screen.getByText('비밀번호가 일치하지 않습니다')).toBeInTheDocument();
  expect(createMock).not.toHaveBeenCalled();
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

it('전문 보기로 동의서를 열고, 동의하면 그 칸만 체크하고 닫는다', () => {
  renderScreen();

  fireEvent.click(screen.getByRole('button', { name: COLLECTION_BUTTON }));
  const panel = screen.getByRole('region', { name: COLLECTION_PANEL });
  expect(
    within(panel).getByRole('heading', { level: 3, name: '2. 수집 항목' }),
  ).toBeInTheDocument();

  fireEvent.click(within(panel).getByRole('button', { name: '동의합니다' }));

  expect(screen.queryByRole('region', { name: COLLECTION_PANEL })).not.toBeInTheDocument();
  expect(checkbox(COLLECTION_CHECKBOX)).toBeChecked();
  expect(agreeCheckboxes().filter((box) => (box as HTMLInputElement).checked)).toHaveLength(1);
});

it('개인정보 처리방침은 동의받지 않고 보여 주기만 한다', () => {
  renderScreen();
  const openButton = screen.getByRole('button', { name: '개인정보 처리방침 보기' });

  fireEvent.click(openButton);
  const panel = screen.getByRole('region', { name: '개인정보 처리방침' });
  expect(within(panel).queryByRole('button', { name: '동의합니다' })).not.toBeInTheDocument();

  fireEvent.click(within(panel).getByRole('button', { name: '닫기' }));
  expect(openButton).toHaveFocus();
  agreeCheckboxes().forEach((box) => expect(box).not.toBeChecked());
});

it('문서 창을 열면 제목으로, 닫거나 동의하면 창을 연 버튼으로 포커스를 옮기고 열림 상태를 연결한다', () => {
  renderScreen();
  const openButton = screen.getByRole('button', { name: COLLECTION_BUTTON });
  const termsButton = screen.getByRole('button', { name: '이용약관 전문 보기' });
  expect(openButton).toHaveAttribute('aria-expanded', 'false');
  expect(openButton).not.toHaveAttribute('aria-controls');

  fireEvent.click(openButton);
  const panel = screen.getByRole('region', { name: COLLECTION_PANEL });
  expect(openButton).toHaveAttribute('aria-expanded', 'true');
  expect(openButton).toHaveAttribute('aria-controls', panel.id);
  expect(termsButton).toHaveAttribute('aria-expanded', 'false');
  expect(within(panel).getByRole('heading', { level: 2 })).toHaveFocus();

  // 넓은 화면에서는 창을 닫지 않고 다른 문서를 바로 열 수 있다.
  fireEvent.click(termsButton);
  expect(screen.queryByRole('region', { name: COLLECTION_PANEL })).not.toBeInTheDocument();
  expect(screen.getByRole('heading', { level: 2, name: '이용약관' })).toHaveFocus();
  fireEvent.click(screen.getByRole('button', { name: '닫기' }));
  expect(termsButton).toHaveFocus();

  fireEvent.click(openButton);
  fireEvent.click(screen.getByRole('button', { name: '동의합니다' }));
  expect(openButton).toHaveFocus();
  expect(openButton).toHaveAttribute('aria-expanded', 'false');
});

it('문서 창이 열려 있어도 폼은 그대로 두어 입력값이 남는다', () => {
  renderScreen();
  type(screen.getByLabelText('비밀번호'), 'password1');

  fireEvent.click(screen.getByRole('button', { name: COLLECTION_BUTTON }));
  fireEvent.click(screen.getByRole('button', { name: '닫기' }));

  expect(screen.getByLabelText('비밀번호')).toHaveValue('password1');
});

it('선생님에게는 제3자 제공 동의를 받지 않는다', () => {
  renderScreen('TEACHER');

  expect(agreeCheckboxes()).toHaveLength(2);
  expect(
    screen.queryByRole('checkbox', { name: '[필수] 개인정보 제3자 제공 동의' }),
  ).not.toBeInTheDocument();
});

it('선생님은 성함·소속 부서까지 채워야 가입하기를 켜고, 소개는 비워도 된다', async () => {
  renderScreen('TEACHER');
  await sendCode();
  await verify();
  fillPasswordsAndAgree();
  expect(signUpButton()).toBeDisabled();

  type(textbox('성함'), '김선생');
  expect(signUpButton()).toBeDisabled();

  fireEvent.change(screen.getByRole('combobox', { name: '소속 부서' }), {
    target: { value: 'GRADE' },
  });
  expect(textbox('소개')).toHaveValue('');
  expect(signUpButton()).toBeEnabled();

  type(textbox('성함'), ' ');
  expect(signUpButton()).toBeDisabled();
});

it('선생님은 성함·소속 부서·소개를 받아 함께 보낸다', async () => {
  createMock.mockResolvedValueOnce({ ok: true });
  renderScreen('TEACHER');

  expect(screen.getByRole('heading', { level: 1, name: '선생님 회원가입' })).toBeInTheDocument();
  await sendCode();
  await verify();
  fillPasswordsAndAgree();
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

// 응답을 원하는 때 돌려주려고 resolve를 밖으로 꺼낸다.
const deferred = <T,>() => {
  let resolve!: (value: T) => void;
  const promise = new Promise<T>((r) => {
    resolve = r;
  });
  return { promise, resolve };
};

it('코드를 보내는 동안 이메일을 고치면 늦게 온 발송 응답을 새 이메일에 적용하지 않는다', async () => {
  const send = deferred<{ ok: true }>();
  sendMock.mockReturnValueOnce(send.promise);
  renderScreen();

  type(textbox('이메일 아이디'), 's25008');
  fireEvent.click(screen.getByRole('button', { name: '코드 전송' }));
  await waitFor(() => expect(sendMock).toHaveBeenCalledWith('s25008@gsm.hs.kr'));
  type(textbox('이메일 아이디'), 's25009');

  await act(async () => {
    send.resolve({ ok: true });
    await send.promise;
  });

  expect(screen.getByRole('button', { name: '코드 전송' })).toBeEnabled();
  expect(screen.queryByText('인증 코드를 보냈습니다. 메일함을 확인하세요')).not.toBeInTheDocument();
  expect(textbox('인증 코드')).toBeDisabled();
});

it('코드는 보낸 이메일로 확인하고, 확인 중에 다시 보내면 늦게 온 확인 응답을 버린다', async () => {
  renderScreen();
  await sendCode();

  const verify = deferred<{ ok: true }>();
  verifyMock.mockReturnValueOnce(verify.promise);
  type(textbox('인증 코드'), '25095814');
  expect(verifyMock).toHaveBeenCalledWith('s25008@gsm.hs.kr', '25095814');

  sendMock.mockResolvedValueOnce({ ok: true });
  fireEvent.click(screen.getByRole('button', { name: '재전송' }));
  await waitFor(() => expect(sendMock).toHaveBeenCalledTimes(2));

  await act(async () => {
    verify.resolve({ ok: true });
    await verify.promise;
  });

  expect(screen.queryByText('인증되었습니다')).not.toBeInTheDocument();
  expect(textbox('이메일 아이디')).toBeEnabled();
});

it('재전송을 기다리는 동안에는 코드를 입력·확인하지 못하고, 재전송 뒤 인증은 풀린 상태다', async () => {
  renderScreen();
  await sendCode();

  const resend = deferred<{ ok: true }>();
  sendMock.mockReturnValueOnce(resend.promise);
  fireEvent.click(screen.getByRole('button', { name: '재전송' }));

  await waitFor(() => expect(textbox('인증 코드')).toBeDisabled());
  type(textbox('인증 코드'), '25095814');
  expect(verifyMock).not.toHaveBeenCalled();

  await act(async () => {
    resend.resolve({ ok: true });
    await resend.promise;
  });

  expect(textbox('인증 코드')).toBeEnabled();
  expect(textbox('인증 코드')).toHaveValue('');
  expect(textbox('이메일 아이디')).toBeEnabled();
  expect(screen.queryByText('인증되었습니다')).not.toBeInTheDocument();
});

it('가입 요청을 보내는 동안에는 재전송을 막는다', async () => {
  const create = deferred<{ ok: true }>();
  createMock.mockReturnValueOnce(create.promise);
  renderScreen();
  await sendCode();
  await verify();
  fillPasswordsAndAgree();

  fireEvent.click(screen.getByRole('button', { name: '가입하기' }));

  await waitFor(() => expect(screen.getByRole('button', { name: '가입하는 중…' })).toBeDisabled());
  expect(screen.getByRole('button', { name: '재전송' })).toBeDisabled();

  await act(async () => {
    create.resolve({ ok: true });
    await create.promise;
  });
});

it('이메일 전체를 붙여 넣어도 도메인을 한 번만 붙여 코드를 보내고 확인한다', async () => {
  sendMock.mockResolvedValueOnce({ ok: true });
  verifyMock.mockResolvedValueOnce({ ok: true });
  renderScreen();

  type(textbox('이메일 아이디'), 's25008@gsm.hs.kr');
  fireEvent.click(screen.getByRole('button', { name: '코드 전송' }));
  await screen.findByRole('button', { name: '재전송' });
  type(textbox('인증 코드'), '25095814');

  expect(sendMock).toHaveBeenCalledWith('s25008@gsm.hs.kr');
  await waitFor(() => expect(verifyMock).toHaveBeenCalledWith('s25008@gsm.hs.kr', '25095814'));
});

it('가입이 409면 이메일 칸에 알리고 잠긴 이메일·코드 칸을 풀어 다시 시작할 수 있게 한다', async () => {
  createMock.mockResolvedValueOnce({ ok: false, status: 409, message: '' });
  renderScreen();
  await sendCode();
  await verify();
  fillPasswordsAndAgree();

  fireEvent.click(screen.getByRole('button', { name: '가입하기' }));

  expect(await screen.findByText('이미 이 이메일로 가입한 계정이 있습니다')).toBeInTheDocument();
  expect(textbox('이메일 아이디')).toBeEnabled();
  expect(screen.getByRole('button', { name: '코드 전송' })).toBeEnabled();
  expect(screen.queryByText('인증되었습니다')).not.toBeInTheDocument();
});

it('가입이 400이면 코드가 맞지 않다고 알리고 코드를 다시 입력하게 한다', async () => {
  createMock.mockResolvedValueOnce({ ok: false, status: 400, message: '' });
  renderScreen();
  await sendCode();
  await verify();
  fillPasswordsAndAgree();

  fireEvent.click(screen.getByRole('button', { name: '가입하기' }));

  expect(await screen.findByText('인증 코드가 맞지 않습니다')).toBeInTheDocument();
  expect(textbox('인증 코드')).toBeEnabled();
});

it('서버가 이메일을 거절(400)하면 이메일 칸에 알린다', async () => {
  sendMock.mockResolvedValueOnce({ ok: false, status: 400, message: '' });
  renderScreen();

  type(textbox('이메일 아이디'), '홍길동');
  fireEvent.click(screen.getByRole('button', { name: '코드 전송' }));

  expect(await screen.findByText('이메일 아이디를 확인하세요')).toBeInTheDocument();
  expect(toast.error).not.toHaveBeenCalled();
});

it('코드 확인이 네트워크 오류로 실패하면 코드 칸에 알리고, 가입하기를 누르면 다시 확인한다', async () => {
  renderScreen();
  await sendCode();

  verifyMock.mockResolvedValueOnce({ ok: false, status: 0, message: '' });
  type(textbox('인증 코드'), '25095814');
  expect(
    await screen.findByText('인증 코드를 확인하지 못했습니다. 코드를 다시 입력하세요'),
  ).toBeInTheDocument();

  verifyMock.mockResolvedValueOnce({ ok: true });
  fillPasswordsAndAgree();
  fireEvent.click(screen.getByRole('button', { name: '가입하기' }));

  expect(await screen.findByText('인증되었습니다')).toBeInTheDocument();
  expect(verifyMock).toHaveBeenCalledTimes(2);
  expect(createMock).not.toHaveBeenCalled();
});

it('코드를 확인하는 중에 가입하기를 누르면 확인을 다시 보내지 않고 첫 결과를 기다린다', async () => {
  renderScreen();
  await sendCode();

  const verify = deferred<{ ok: false; status: number; message: string }>();
  verifyMock.mockReturnValueOnce(verify.promise);
  type(textbox('인증 코드'), '25095814');
  fillPasswordsAndAgree();
  fireEvent.click(screen.getByRole('button', { name: '가입하기' }));

  // 폼 검증이 끝나 onInvalidSubmit까지 돈 뒤에 센다.
  expect(await screen.findByText('이메일 인증을 마치세요')).toBeInTheDocument();
  expect(verifyMock).toHaveBeenCalledTimes(1);

  await act(async () => {
    verify.resolve({ ok: false, status: 0, message: '' });
    await verify.promise;
  });
  expect(
    screen.getByText('인증 코드를 확인하지 못했습니다. 코드를 다시 입력하세요'),
  ).toBeInTheDocument();

  // 첫 확인이 끝난 뒤의 '가입하기'는 다시 확인한다.
  verifyMock.mockResolvedValueOnce({ ok: true });
  fireEvent.click(screen.getByRole('button', { name: '가입하기' }));

  expect(await screen.findByText('인증되었습니다')).toBeInTheDocument();
  expect(verifyMock).toHaveBeenCalledTimes(2);
  expect(createMock).not.toHaveBeenCalled();
});

it('인증 코드 칸에 공백만 8칸 넣으면 확인하지 않고 가입하기도 막는다', async () => {
  renderScreen();
  await sendCode();
  fillPasswordsAndAgree();

  type(textbox('인증 코드'), '        ');

  expect(verifyMock).not.toHaveBeenCalled();
  expect(signUpButton()).toBeDisabled();
});

it('확인에 실패한 코드가 남은 채 재전송을 기다리는 동안에는 가입하기를 막는다', async () => {
  renderScreen();
  await sendCode();
  verifyMock.mockResolvedValueOnce({ ok: false, status: 0, message: '' });
  type(textbox('인증 코드'), '25095814');
  await screen.findByText('인증 코드를 확인하지 못했습니다. 코드를 다시 입력하세요');
  fillPasswordsAndAgree();
  expect(signUpButton()).toBeEnabled();

  const resend = deferred<{ ok: true }>();
  sendMock.mockReturnValueOnce(resend.promise);
  fireEvent.click(screen.getByRole('button', { name: '재전송' }));

  await waitFor(() => expect(signUpButton()).toBeDisabled());

  await act(async () => {
    resend.resolve({ ok: true });
    await resend.promise;
  });
});
