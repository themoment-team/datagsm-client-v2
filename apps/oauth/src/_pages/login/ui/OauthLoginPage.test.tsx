import { ApiError } from '@datagsm/core/shared/api';
import { render, screen } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';

import { getOauthSession } from '@/entities/oauth-session/index.server';

import { OauthLoginPage } from './OauthLoginPage';

vi.mock('@/entities/oauth-session/index.server', () => ({ getOauthSession: vi.fn() }));
vi.mock('@/shared/config', () => ({
  env: {
    APP_CLIENT_URL: 'https://datagsm.kr',
    APP_DOCS_URL: 'https://docs.example.com',
    APP_STATUS_URL: 'https://status.example.com',
  },
}));
vi.mock('../api/submitLogin', () => ({ submitLogin: vi.fn() }));
vi.mock('../api/getDataEditRequirements', () => ({ getDataEditRequirements: vi.fn() }));

const getOauthSessionMock = vi.mocked(getOauthSession);

afterEach(() => {
  getOauthSessionMock.mockReset();
});

const renderPage = async (searchParams: Record<string, string | string[] | undefined>) =>
  render(
    await OauthLoginPage({
      params: Promise.resolve({}),
      searchParams: Promise.resolve(searchParams),
    }),
  );

const expiredHeading = () => screen.getByRole('heading', { name: '인증 세션이 만료되었습니다' });

it('세션 정보로 서비스 이름, 권한, 남은 시간을 그린다', async () => {
  getOauthSessionMock.mockResolvedValueOnce({
    serviceName: '급식 알리미',
    scopes: [{ id: 'datagsm:account_read', label: '계정 정보 읽기' }],
    remainingSeconds: 583,
  });

  await renderPage({ token: 'state-token' });

  expect(getOauthSessionMock).toHaveBeenCalledWith('state-token');
  expect(screen.getByText('급식 알리미가 아래 권한을 요청합니다.')).toBeInTheDocument();
  expect(screen.getByText('계정 정보 읽기')).toBeInTheDocument();
  expect(screen.getByText('세션 만료까지 09:43')).toBeInTheDocument();
});

it('token이 없으면 조회하지 않고 잘못된 접근을 그린다', async () => {
  await renderPage({});

  expect(getOauthSessionMock).not.toHaveBeenCalled();
  expect(screen.getByRole('heading', { name: '잘못된 접근입니다' })).toBeInTheDocument();
  expect(screen.getByRole('button', { name: '로그인으로 돌아가기' })).toBeInTheDocument();
});

it('토큰이 없거나 만료돼 401이면 만료 화면을 그린다', async () => {
  getOauthSessionMock.mockRejectedValueOnce(
    new ApiError({ status: 401, code: 'ERR_BAD_REQUEST', message: '유효하지 않은 토큰입니다.' }),
  );

  await renderPage({ token: 'expired' });

  expect(expiredHeading()).toBeInTheDocument();
});

it('그 밖의 실패는 동의 화면과 같이 서비스 정보를 불러오지 못했다고 알린다', async () => {
  getOauthSessionMock.mockRejectedValueOnce(
    new ApiError({ status: 0, code: 'ERR_NETWORK', message: 'Network Error' }),
  );

  await renderPage({ token: 't' });

  expect(
    screen.getByRole('heading', { name: '서비스 정보를 불러오지 못했습니다' }),
  ).toBeInTheDocument();
  expect(screen.getByRole('link', { name: '기술문서' })).toHaveAttribute(
    'href',
    'https://docs.example.com',
  );
  expect(screen.getByRole('link', { name: '서버 상태 확인' })).toHaveAttribute(
    'href',
    'https://status.example.com',
  );
});
