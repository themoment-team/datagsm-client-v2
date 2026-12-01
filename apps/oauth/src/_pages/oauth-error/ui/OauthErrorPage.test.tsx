import { render, screen } from '@testing-library/react';
import { expect, it } from 'vitest';

import { OauthErrorPage } from './OauthErrorPage';

const heading = (name: string) => screen.getByRole('heading', { level: 1, name });

it('invalid_client는 등록되지 않은 서비스와 요청한 client_id를 보여 준다', () => {
  render(<OauthErrorPage error="invalid_client" clientId="0f8fad5b-d9cb-469f-a165-70867728950e" />);

  expect(heading('서비스를 찾을 수 없습니다')).toBeInTheDocument();
  expect(screen.getByText('0f8fad5b-d9cb-469f-a165-70867728950e')).toBeInTheDocument();
});

it('session_expired는 인증 세션 만료 안내를 보여 준다', () => {
  render(<OauthErrorPage error="session_expired" />);

  expect(heading('인증 세션이 만료되었습니다')).toBeInTheDocument();
});

it.each([['invalid_request'], ['unknown_error'], [undefined]])(
  '%s는 잘못된 접근 안내를 보여 준다',
  (error) => {
    render(<OauthErrorPage error={error} />);

    expect(heading('잘못된 접근입니다')).toBeInTheDocument();
  },
);
