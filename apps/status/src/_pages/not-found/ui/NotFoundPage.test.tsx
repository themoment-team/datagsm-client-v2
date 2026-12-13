import { render, screen } from '@testing-library/react';
import { expect, it } from 'vitest';

import { NotFoundPage } from './NotFoundPage';

it('사이드바 없는 카드 404를 렌더하고 client 랜딩으로 보낸다', () => {
  render(<NotFoundPage clientUrl="https://datagsm.kr" />);

  expect(
    screen.getByRole('heading', { level: 1, name: '페이지를 찾을 수 없습니다' }),
  ).toBeInTheDocument();
  expect(screen.getByText('404')).toBeInTheDocument();
  expect(screen.getByRole('link', { name: 'DataGSM으로 이동' })).toHaveAttribute(
    'href',
    'https://datagsm.kr',
  );
  expect(screen.queryByRole('link', { name: '이전 페이지' })).not.toBeInTheDocument();
});
