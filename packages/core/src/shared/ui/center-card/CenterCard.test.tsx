import { render, screen } from '@testing-library/react';
import { expect, it } from 'vitest';

import { CenterCard } from './CenterCard';

it('브랜드와 children을 그리고, badge를 넘기지 않으면 배지가 없다', () => {
  render(
    <CenterCard>
      <p>안내</p>
    </CenterCard>,
  );

  expect(screen.getByRole('main')).toBeInTheDocument();
  expect(screen.getByText('DATA GSM')).toBeInTheDocument();
  expect(screen.getByText('안내')).toBeInTheDocument();
  expect(screen.queryByText('관리자')).not.toBeInTheDocument();
});

it('badge를 넘기면 브랜드 옆에 배지를 그린다', () => {
  render(<CenterCard badge="관리자">안내</CenterCard>);

  expect(screen.getByText('관리자')).toBeInTheDocument();
});
