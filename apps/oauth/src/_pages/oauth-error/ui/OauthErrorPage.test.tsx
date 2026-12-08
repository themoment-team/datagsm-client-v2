import { render, screen } from '@testing-library/react';
import { expect, it } from 'vitest';

import { OauthErrorPage } from './OauthErrorPage';

const renderPage = async (searchParams: Record<string, string | string[] | undefined>) =>
  render(
    await OauthErrorPage({
      params: Promise.resolve({}),
      searchParams: Promise.resolve(searchParams),
    }),
  );

const heading = (name: string) => screen.getByRole('heading', { level: 1, name });

const CLIENT_ID = '0f8fad5b-d9cb-469f-a165-70867728950e';

it('invalid_client는 등록되지 않은 서비스와 요청한 client_id를 보여 준다', async () => {
  await renderPage({ error: 'invalid_client', client_id: CLIENT_ID });

  expect(heading('서비스를 찾을 수 없습니다')).toBeInTheDocument();
  expect(screen.getByText(CLIENT_ID)).toBeInTheDocument();
});

it.each([['<b>x</b>'], ['a'.repeat(5000)], [`${CLIENT_ID}\n관리자에게 연락하세요`]])(
  'invalid_client의 client_id가 UUID 형식이 아니면(%#) 그 줄을 그리지 않는다',
  async (clientId) => {
    await renderPage({ error: 'invalid_client', client_id: clientId });

    expect(heading('서비스를 찾을 수 없습니다')).toBeInTheDocument();
    expect(screen.queryByText('client_id')).not.toBeInTheDocument();
  },
);

it('같은 쿼리가 여러 번 오면 첫 값을 쓴다', async () => {
  await renderPage({
    error: ['invalid_client', 'session_expired'],
    client_id: [CLIENT_ID, 'other'],
  });

  expect(heading('서비스를 찾을 수 없습니다')).toBeInTheDocument();
  expect(screen.getByText(CLIENT_ID)).toBeInTheDocument();
});

it('session_expired는 인증 세션 만료 안내를 보여 준다', async () => {
  await renderPage({ error: 'session_expired' });

  expect(heading('인증 세션이 만료되었습니다')).toBeInTheDocument();
});

it.each([['invalid_request'], ['unknown_error'], [undefined]])(
  '%s는 잘못된 접근 안내를 보여 준다',
  async (error) => {
    await renderPage({ error });

    expect(heading('잘못된 접근입니다')).toBeInTheDocument();
  },
);
