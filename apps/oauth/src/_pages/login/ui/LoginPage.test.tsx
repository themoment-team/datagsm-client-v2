import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import type { ComponentProps } from 'react';
import { expect, it, vi } from 'vitest';

import { LoginPage } from './LoginPage';

const renderLoginPage = (props: Partial<ComponentProps<typeof LoginPage>> = {}) => {
  const onSubmit = vi.fn();
  render(
    <LoginPage
      clientName="급식 알리미"
      scopes={[
        { id: 'self:read', label: '내 정보 읽기' },
        { id: 'email:read', label: '이메일 읽기' },
      ]}
      sessionRemainingSeconds={583}
      signUpHref="/signup?session=abc"
      resetPasswordHref="/reset-password?session=abc"
      onSubmit={onSubmit}
      {...props}
    />,
  );
  return { onSubmit };
};

const emailInput = () => screen.getByRole('textbox', { name: '이메일 아이디' });
const passwordInput = () => screen.getByLabelText('비밀번호');
const submit = () => fireEvent.click(screen.getByRole('button', { name: '로그인' }));
// jsdom에는 AnimationEvent가 없어 React가 animationstart 대신 webkitAnimationStart를 듣는다(브라우저에서는 animationstart).
const startAnimation = (element: HTMLElement, animationName: string) =>
  fireEvent(
    element,
    Object.assign(new Event('webkitAnimationStart', { bubbles: true }), { animationName }),
  );

it('제목, 요청 문구, 권한 목록, 세션 남은 시간을 그린다', () => {
  renderLoginPage();

  expect(screen.getByRole('heading', { level: 1, name: '로그인' })).toBeInTheDocument();
  expect(screen.getByText('급식 알리미가 아래 권한을 요청합니다.')).toBeInTheDocument();
  const items = within(screen.getByRole('list')).getAllByRole('listitem');
  expect(items.map((item) => item.textContent)).toEqual(['내 정보 읽기', '이메일 읽기']);
  expect(screen.getByText('세션 만료까지 09:43')).toBeInTheDocument();
});

it('서비스 이름이 받침 있는 한글로 끝나면 요청 문구에 "이"를 붙인다', () => {
  renderLoginPage({ clientName: '급식 앱' });

  expect(screen.getByText('급식 앱이 아래 권한을 요청합니다.')).toBeInTheDocument();
});

it('이메일 칸은 아이디만 받고 도메인을 칸 안에 보여 준다', () => {
  renderLoginPage();

  expect(emailInput()).toHaveAttribute('type', 'text');
  expect(emailInput()).toHaveAttribute('autocomplete', 'username');
  expect(emailInput()).toHaveAccessibleDescription('@gsm.hs.kr');
  expect(passwordInput()).toHaveAttribute('type', 'password');
  expect(passwordInput()).toHaveAttribute('autocomplete', 'current-password');
});

it('이메일 아이디와 비밀번호를 모두 채워야 로그인 버튼을 켜고, 하나라도 비우면 다시 막는다', () => {
  renderLoginPage();
  const button = screen.getByRole('button', { name: '로그인' });
  expect(button).toBeDisabled();

  fireEvent.change(emailInput(), { target: { value: 's25008' } });
  expect(button).toBeDisabled();

  fireEvent.change(passwordInput(), { target: { value: 'secret' } });
  expect(button).toBeEnabled();

  fireEvent.change(emailInput(), { target: { value: '   ' } });
  expect(button).toBeDisabled();
});

it('브라우저가 자동 완성하면 값을 읽기 전이라도 로그인 버튼을 켜고, 칸을 고치면 다시 값으로 판단한다', () => {
  renderLoginPage();
  const button = screen.getByRole('button', { name: '로그인' });

  // 다른 애니메이션은 자동 완성으로 보지 않는다.
  startAnimation(passwordInput(), 'fade');
  expect(button).toBeDisabled();

  startAnimation(passwordInput(), 'autofill');
  expect(button).toBeEnabled();

  fireEvent.change(passwordInput(), { target: { value: 'secret' } });
  expect(button).toBeDisabled();

  fireEvent.change(emailInput(), { target: { value: 's25008' } });
  expect(button).toBeEnabled();
});

it('형식이 틀린 이메일 아이디는 버튼을 막지 않고, 누르면 칸 아래에 알린다', async () => {
  const { onSubmit } = renderLoginPage();

  fireEvent.change(emailInput(), { target: { value: 'a@b' } });
  fireEvent.change(passwordInput(), { target: { value: 'secret' } });
  submit();

  expect(await screen.findByText('이메일 형식을 확인하세요')).toBeInTheDocument();
  expect(emailInput()).toHaveAttribute('aria-invalid', 'true');
  expect(onSubmit).not.toHaveBeenCalled();
});

it('값을 채워 제출하면 도메인을 붙인 email과 비밀번호로 onSubmit을 부른다', async () => {
  const { onSubmit } = renderLoginPage();

  fireEvent.change(emailInput(), { target: { value: 's25008' } });
  fireEvent.change(passwordInput(), { target: { value: 'secret' } });
  submit();

  await waitFor(() => expect(onSubmit).toHaveBeenCalledTimes(1));
  expect(onSubmit.mock.calls[0]?.[0]).toEqual({ email: 's25008@gsm.hs.kr', password: 'secret' });
});

it('submitting이면 로그인 버튼을 막고 문구를 바꾸며, 눌러도 onSubmit을 부르지 않는다', async () => {
  const { onSubmit } = renderLoginPage({ submitting: true });

  fireEvent.change(emailInput(), { target: { value: 's25008' } });
  fireEvent.change(passwordInput(), { target: { value: 'secret' } });
  const button = screen.getByRole('button', { name: '로그인하는 중…' });
  expect(button).toBeDisabled();
  fireEvent.click(button);

  await new Promise((resolve) => setTimeout(resolve, 0));
  expect(onSubmit).not.toHaveBeenCalled();
});

it('error를 넘기면 비밀번호 칸에 오류 문구를 알림으로 보인다', () => {
  renderLoginPage({ error: '이메일과 비밀번호를 확인하세요' });

  expect(screen.getByRole('alert')).toHaveTextContent('이메일과 비밀번호를 확인하세요');
  expect(passwordInput()).toHaveAttribute('aria-invalid', 'true');
  expect(passwordInput()).toHaveAccessibleDescription('이메일과 비밀번호를 확인하세요');
  expect(emailInput()).not.toHaveAttribute('aria-invalid');
});

it('회원가입·비밀번호 찾기 링크는 받은 주소를 새 탭으로 연다', () => {
  renderLoginPage();

  expect(screen.getByRole('link', { name: '회원가입' })).toHaveAttribute(
    'href',
    '/signup?session=abc',
  );
  expect(screen.getByRole('link', { name: '비밀번호 찾기' })).toHaveAttribute(
    'href',
    '/reset-password?session=abc',
  );
  expect(screen.getByRole('link', { name: '회원가입' })).toHaveAttribute('target', '_blank');
  expect(screen.getByRole('link', { name: '비밀번호 찾기' })).toHaveAttribute('target', '_blank');
});

it('요청 권한이 없으면 요청 문구와 권한 목록을 그리지 않는다', () => {
  renderLoginPage({ scopes: [] });

  expect(screen.queryByText(/아래 권한을 요청합니다/)).not.toBeInTheDocument();
  expect(screen.queryByRole('list')).not.toBeInTheDocument();
});

it('notice를 넘기면 입력칸 아래에 경고 안내를 알림으로 보인다', () => {
  renderLoginPage({ notice: '승인 대기 중인 계정입니다.' });

  expect(screen.getByRole('alert')).toHaveTextContent('승인 대기 중인 계정입니다.');
});
