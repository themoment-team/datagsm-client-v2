import { toast } from '@datagsm/core/shared/ui/toast';
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';

import { submitConsent } from '../api/submitConsent';
import { ConsentScreen } from './ConsentScreen';

vi.mock('../api/submitConsent', () => ({ submitConsent: vi.fn() }));
vi.mock('@datagsm/core/shared/ui/toast', () => ({ toast: { error: vi.fn() } }));

const submitMock = vi.mocked(submitConsent);
const assignMock = vi.fn();
const CONSENT_URL = 'https://oauth.example.com/v1/oauth/authorize/consent';

beforeEach(() => {
  vi.stubGlobal('location', { ...window.location, assign: assignMock });
});

afterEach(() => {
  // 세션 마감 시각을 토큰마다 sessionStorage에 남기므로 테스트끼리 섞이지 않게 지운다.
  sessionStorage.clear();
  vi.resetAllMocks();
  vi.unstubAllGlobals();
  vi.useRealTimers();
});

const renderScreen = (initialRemainingSeconds = 600) =>
  render(
    <ConsentScreen
      token="state-token"
      clientName="급식 알리미"
      scopes={[{ id: 'datagsm:account_read', label: '계정 정보 읽기' }]}
      initialRemainingSeconds={initialRemainingSeconds}
      consentUrl={CONSENT_URL}
    />,
  );

const expiredHeading = () => screen.findByRole('heading', { name: '인증 세션이 만료되었습니다' });

it('승인하면 서버가 준 주소로 이동하고, 처리하는 동안 두 버튼을 막는다', async () => {
  submitMock.mockResolvedValueOnce({
    ok: true,
    redirectUrl: 'https://service.example.com/cb?code=c',
  });
  renderScreen();

  fireEvent.click(screen.getByRole('button', { name: '승인' }));

  await waitFor(() =>
    expect(assignMock).toHaveBeenCalledWith('https://service.example.com/cb?code=c'),
  );
  expect(submitMock).toHaveBeenCalledWith(CONSENT_URL, 'state-token', true);
  expect(screen.getByRole('button', { name: '처리 중…' })).toBeDisabled();
  expect(screen.getByRole('button', { name: '거부' })).toBeDisabled();
});

it('거부하면 approved=false로 보내고 서버가 준 주소(access_denied)로 이동한다', async () => {
  submitMock.mockResolvedValueOnce({
    ok: true,
    redirectUrl: 'https://service.example.com/cb?error=access_denied',
  });
  renderScreen();

  fireEvent.click(screen.getByRole('button', { name: '거부' }));

  await waitFor(() =>
    expect(assignMock).toHaveBeenCalledWith('https://service.example.com/cb?error=access_denied'),
  );
  expect(submitMock).toHaveBeenCalledWith(CONSENT_URL, 'state-token', false);
});

it.each([
  ['request-expired', '인증 요청이 만료되었습니다'],
  ['session-expired', '인증 세션이 만료되었습니다'],
] as const)('%s면 토스트를 띄우고 만료 화면으로 바꾼다', async (reason, title) => {
  submitMock.mockResolvedValueOnce({ ok: false, reason });
  renderScreen();

  fireEvent.click(screen.getByRole('button', { name: '승인' }));

  expect(await expiredHeading()).toBeInTheDocument();
  expect(toast.error).toHaveBeenCalledWith(title, { description: '서비스에서 다시 로그인하세요.' });
});

it.each([
  ['failed', '요청을 처리하지 못했습니다', '다시 시도하세요.'],
  ['network', '네트워크 오류가 발생했습니다', '연결을 확인하고 다시 시도하세요.'],
  ['bad-response', '응답이 올바르지 않습니다', '다시 시도하세요.'],
  ['bad-format', '서버 응답 형식이 예상과 다릅니다', '백엔드 배포 상태를 확인하세요.'],
] as const)('%s면 토스트를 띄우고 다시 누를 수 있게 둔다', async (reason, title, description) => {
  submitMock.mockResolvedValueOnce({ ok: false, reason });
  renderScreen();

  fireEvent.click(screen.getByRole('button', { name: '승인' }));

  await waitFor(() => expect(toast.error).toHaveBeenCalledWith(title, { description }));
  expect(screen.getByRole('button', { name: '승인' })).toBeEnabled();
  expect(screen.getByRole('heading', { name: '접근 권한 동의' })).toBeInTheDocument();
});

it('남은 시간이 0이 되면 만료 화면으로 바꾼다', () => {
  vi.useFakeTimers();
  renderScreen(2);

  expect(screen.getByText('세션 만료까지 00:02')).toBeInTheDocument();
  act(() => {
    vi.advanceTimersByTime(2000);
  });

  expect(screen.getByRole('heading', { name: '인증 세션이 만료되었습니다' })).toBeInTheDocument();
});
