import { render, screen, within } from '@testing-library/react';
import { expect, it } from 'vitest';

import { DocsTable } from './DocsTable';

it('머리 칸과 줄을 그리고 mono 칸은 고정폭 글자, 고정 폭 칸은 여백을 더한 폭을 쓴다', () => {
  render(
    <DocsTable
      columns={[{ label: '코드', width: 64, mono: true }, { label: '뜻' }]}
      rows={[['200', '요청이 성공했습니다']]}
    />,
  );

  const head = screen.getByRole('columnheader', { name: '코드' });
  expect(head).toHaveStyle({ width: '92px' });
  const row = screen.getAllByRole('row')[1]!;
  expect(within(row).getByRole('cell', { name: '200' })).toHaveClass('font-mono', 'text-code-12');
  expect(within(row).getByRole('cell', { name: '요청이 성공했습니다' })).toHaveClass(
    'text-label-14',
  );
});
