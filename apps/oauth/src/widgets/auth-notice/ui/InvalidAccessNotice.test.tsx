import { render, screen } from '@testing-library/react';
import { expect, it } from 'vitest';

import { InvalidAccessNotice } from './InvalidAccessNotice';

it('제목과 안내만 그리고 버튼과 링크는 없다', () => {
  render(<InvalidAccessNotice />);

  expect(screen.getByRole('heading', { level: 1, name: '잘못된 접근입니다' })).toBeInTheDocument();
  expect(screen.getByText(/잘못되었거나 만료된 접근입니다\./)).toHaveTextContent(
    '서비스에서 다시 로그인하세요.',
  );
  expect(screen.queryByRole('button')).toBeNull();
  expect(screen.queryByRole('link')).toBeNull();
});
