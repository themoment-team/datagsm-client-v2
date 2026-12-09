import { toast } from '@datagsm/core/shared/ui/toast';
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';

import { getDataEditRequirements } from '../api/getDataEditRequirements';
import { submitLogin } from '../api/submitLogin';
import { LoginScreen } from './LoginScreen';

vi.mock('../api/submitLogin', () => ({ submitLogin: vi.fn() }));
vi.mock('../api/getDataEditRequirements', () => ({ getDataEditRequirements: vi.fn() }));
vi.mock('@datagsm/core/shared/ui/toast', () => ({
  toast: Object.assign(vi.fn(), { error: vi.fn() }),
}));

const submitLoginMock = vi.mocked(submitLogin);
const getDataEditRequirementsMock = vi.mocked(getDataEditRequirements);
const assignMock = vi.fn();

beforeEach(() => {
  vi.stubGlobal('location', { ...window.location, assign: assignMock });
});

afterEach(() => {
  // 세션 마감 시각을 토큰마다 sessionStorage에 남기므로 테스트끼리 섞이지 않게 지운다.
  sessionStorage.clear();
  submitLoginMock.mockReset();
  getDataEditRequirementsMock.mockReset();
  assignMock.mockReset();
  vi.mocked(toast).mockReset();
  vi.mocked(toast.error).mockReset();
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

it('승인 대기 계정이면 입력칸 아래에 경고 안내를 보인다', async () => {
  submitLoginMock.mockResolvedValueOnce({ ok: false, reason: 'pending-approval' });
  renderScreen();

  fillAndSubmit();

  expect(await screen.findByRole('alert')).toHaveTextContent(
    '승인 대기 중인 계정입니다. 관리자가 승인하면 로그인할 수 있습니다.',
  );
  expect(screen.getByLabelText('비밀번호')).not.toHaveAttribute('aria-invalid');
});

it.each([
  ['too-many-attempts', '요청이 너무 많습니다', '잠시 뒤 다시 시도하세요.'],
  ['unavailable', '로그인하지 못했습니다', '잠시 뒤 다시 시도하세요.'],
] as const)('%s면 토스트로 알린다', async (reason, title, description) => {
  submitLoginMock.mockResolvedValueOnce({ ok: false, reason });
  renderScreen();

  fillAndSubmit();

  await waitFor(() => expect(toast.error).toHaveBeenCalledWith(title, { description }));
  expect(screen.getByRole('button', { name: '로그인' })).toBeEnabled();
});

it('Server Function 호출이 실패하면 네트워크 오류 토스트를 띄운다', async () => {
  submitLoginMock.mockRejectedValueOnce(new Error('network'));
  renderScreen();

  fillAndSubmit();

  await waitFor(() =>
    expect(toast.error).toHaveBeenCalledWith('네트워크 오류가 발생했습니다', {
      description: '연결을 확인하고 다시 시도하세요.',
    }),
  );
});

it('남은 시간이 1분이 되면 한 번 알린다', async () => {
  vi.useFakeTimers();
  renderScreen(62);

  await act(() => vi.advanceTimersByTimeAsync(2000));
  await act(() => vi.advanceTimersByTimeAsync(3000));

  expect(toast).toHaveBeenCalledTimes(1);
  expect(toast).toHaveBeenCalledWith('1분 뒤 세션이 만료됩니다', {
    icon: expect.anything(),
    description: '시간 안에 로그인을 마치세요.',
  });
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

const CREDENTIALS = { email: 's24001@gsm.hs.kr', password: 'password1' };

const startDataEdit = async () => {
  submitLoginMock.mockResolvedValueOnce({ ok: false, reason: 'data-edit-required' });
  getDataEditRequirementsMock.mockResolvedValueOnce({
    ok: true,
    fields: [
      {
        name: 'MAJOR_CLUB',
        options: [
          { value: 0, label: '무소속' },
          { value: 7, label: '전공 동아리' },
        ],
      },
      { name: 'STUDENT_NUMBER' },
    ],
  });
  renderScreen();
  fillAndSubmit();
  await screen.findByRole('heading', { name: '정보 변경' });
};

const fillStudentNumber = (value: string) => {
  fireEvent.change(screen.getByRole('textbox', { name: '학번' }), { target: { value } });
  fireEvent.click(screen.getByRole('button', { name: '다음' }));
};

it('정보 변경 요청을 받으면 입력칸 단계부터 받은 뒤 값을 실어 로그인을 다시 보낸다', async () => {
  await startDataEdit();

  expect(getDataEditRequirementsMock).toHaveBeenCalledWith(CREDENTIALS);
  expect(screen.getByText('1 / 2')).toBeInTheDocument();
  expect(screen.queryByRole('textbox', { name: '기숙사 호실' })).not.toBeInTheDocument();

  fillStudentNumber('2103');

  expect(await screen.findByText('2 / 2')).toBeInTheDocument();
  submitLoginMock.mockResolvedValueOnce({
    ok: true,
    redirectUrl: 'https://oauth.example.com/next',
  });
  fireEvent.change(screen.getByRole('combobox', { name: '전공동아리' }), {
    target: { value: '7' },
  });
  fireEvent.click(screen.getByRole('button', { name: '저장' }));

  await waitFor(() => expect(assignMock).toHaveBeenCalledWith('https://oauth.example.com/next'));
  expect(submitLoginMock).toHaveBeenLastCalledWith('state-token', CREDENTIALS, {
    studentGrade: 2,
    studentClass: 1,
    studentNumber: 3,
    majorClubId: 7,
  });
});

it('학번이 이미 있으면 학번 단계로 돌아가 그 칸에 알린다', async () => {
  await startDataEdit();
  fillStudentNumber('2103');
  await screen.findByText('2 / 2');

  submitLoginMock.mockResolvedValueOnce({ ok: false, reason: 'student-number-taken' });
  fireEvent.change(screen.getByRole('combobox', { name: '전공동아리' }), {
    target: { value: '0' },
  });
  fireEvent.click(screen.getByRole('button', { name: '저장' }));

  expect(await screen.findByText('이미 등록된 학번입니다')).toBeInTheDocument();
  expect(screen.getByText('1 / 2')).toBeInTheDocument();
  expect(screen.getByRole('textbox', { name: '학번' })).toHaveValue('2103');
});

it('정보 변경 항목을 쓸 수 없으면 로그인 화면에 알린다', async () => {
  submitLoginMock.mockResolvedValueOnce({ ok: false, reason: 'data-edit-required' });
  getDataEditRequirementsMock.mockResolvedValueOnce({ ok: false, reason: 'unsupported' });
  renderScreen();

  fillAndSubmit();

  expect(
    await screen.findByText('이 화면에서 바꿀 수 없는 정보 변경 요청입니다. 관리자에게 문의하세요'),
  ).toBeInTheDocument();
  expect(screen.getByRole('button', { name: '로그인' })).toBeEnabled();
});

it('서버 오류 뒤 입력 검증에 걸리면 서버 오류를 지우고 입력 오류만 보인다', async () => {
  submitLoginMock.mockResolvedValueOnce({ ok: false, reason: 'invalid-credentials' });
  renderScreen();
  fillAndSubmit();
  await screen.findByText('이메일 또는 비밀번호가 일치하지 않습니다');

  fireEvent.change(screen.getByRole('textbox', { name: '이메일 아이디' }), {
    target: { value: 'a@b' },
  });
  fireEvent.click(screen.getByRole('button', { name: '로그인' }));

  expect(await screen.findByText('이메일 형식을 확인하세요')).toBeInTheDocument();
  expect(screen.queryByText('이메일 또는 비밀번호가 일치하지 않습니다')).not.toBeInTheDocument();
  expect(submitLoginMock).toHaveBeenCalledTimes(1);
});

it('1분 미만으로 열면(새로고침 등) 60을 지나지 않아도 한 번 알린다', async () => {
  vi.useFakeTimers();
  renderScreen(45);

  await act(() => vi.advanceTimersByTimeAsync(3000));

  expect(toast).toHaveBeenCalledTimes(1);
  expect(toast).toHaveBeenCalledWith('1분 뒤 세션이 만료됩니다', expect.anything());
});

it('학번을 요청받지 않았는데 학번 중복(409)이 오면 로그인 화면으로 돌아가 알린다', async () => {
  submitLoginMock.mockResolvedValueOnce({ ok: false, reason: 'data-edit-required' });
  getDataEditRequirementsMock.mockResolvedValueOnce({
    ok: true,
    fields: [{ name: 'MAJOR_CLUB', options: [{ value: 7, label: '전공 동아리' }] }],
  });
  renderScreen();
  fillAndSubmit();
  await screen.findByRole('heading', { name: '정보 변경' });

  submitLoginMock.mockResolvedValueOnce({ ok: false, reason: 'student-number-taken' });
  fireEvent.change(screen.getByRole('combobox', { name: '전공동아리' }), {
    target: { value: '7' },
  });
  fireEvent.click(screen.getByRole('button', { name: '저장' }));

  expect(
    await screen.findByText('이미 등록된 학번입니다. 관리자에게 문의하세요'),
  ).toBeInTheDocument();
  expect(screen.getByRole('heading', { name: '로그인' })).toBeInTheDocument();
});
