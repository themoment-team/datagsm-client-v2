import { ApiError } from '@datagsm/core/shared/api';
import { render, screen } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';

import { getOauthSession } from '@/entities/oauth-session/index.server';

import { OauthConsentPage } from './OauthConsentPage';

vi.mock('@/entities/oauth-session/index.server', () => ({ getOauthSession: vi.fn() }));
vi.mock('@/shared/config', () => ({
  env: {
    OAUTH_AUTHORIZATION_BASE_URL: 'https://oauth.example.com',
    APP_DOCS_URL: 'https://docs.example.com',
    APP_STATUS_URL: 'https://status.example.com',
  },
}));
vi.mock('../api/submitConsent', () => ({ submitConsent: vi.fn() }));

const getOauthSessionMock = vi.mocked(getOauthSession);

afterEach(() => {
  getOauthSessionMock.mockReset();
});

const page = (searchParams: Record<string, string | undefined>) =>
  OauthConsentPage({ params: Promise.resolve({}), searchParams: Promise.resolve(searchParams) });

it('세션 정보로 동의 화면을 그린다', async () => {
  getOauthSessionMock.mockResolvedValueOnce({
    serviceName: '급식 알리미',
    scopes: [{ id: 'datagsm:account_read', label: '계정 정보 읽기' }],
    remainingSeconds: 583,
  });

  render(await page({ token: 'state-token' }));

  expect(getOauthSessionMock).toHaveBeenCalledWith('state-token');
  expect(screen.getByRole('heading', { name: '접근 권한 동의' })).toBeInTheDocument();
  expect(screen.getByText('급식 알리미가 아래 권한을 요청합니다.')).toBeInTheDocument();
  expect(screen.getByText('계정 정보 읽기')).toBeInTheDocument();
  expect(screen.getByText('세션 만료까지 09:43')).toBeInTheDocument();
});

it('token이 없으면 조회하지 않고 잘못된 접근을 그린다', async () => {
  render(await page({}));

  expect(getOauthSessionMock).not.toHaveBeenCalled();
  expect(screen.getByRole('heading', { name: '잘못된 접근입니다' })).toBeInTheDocument();
});

it('토큰이 없거나 만료돼 401이면 로그인 화면과 같이 인증 세션 만료를 그린다', async () => {
  getOauthSessionMock.mockRejectedValueOnce(
    new ApiError({ status: 401, code: 'ERR_BAD_REQUEST', message: '유효하지 않은 토큰입니다.' }),
  );

  render(await page({ token: 'expired' }));

  expect(screen.getByRole('heading', { name: '인증 세션이 만료되었습니다' })).toBeInTheDocument();
});

it('그 밖의 실패는 서비스 정보를 불러오지 못했다고 알리고 기술문서·서버 상태로 안내한다', async () => {
  getOauthSessionMock.mockRejectedValueOnce(
    new ApiError({ status: 0, code: 'ERR_NETWORK', message: 'Network Error' }),
  );

  render(await page({ token: 't' }));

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
