import { render, screen, within } from '@testing-library/react';
import { expect, it } from 'vitest';

import { Table, TableBody, TableCell, TableHead, TableHeaderCell, TableRow } from './Table';

const renderTable = () =>
  render(
    <Table>
      <TableHead>
        <TableRow>
          <TableHeaderCell className="w-30">항목</TableHeaderCell>
          <TableHeaderCell>내용</TableHeaderCell>
        </TableRow>
      </TableHead>
      <TableBody>
        <TableRow>
          <TableCell>프로젝트</TableCell>
          <TableCell>DataGSM</TableCell>
        </TableRow>
      </TableBody>
    </Table>,
  );

it('머리줄과 본문을 가진 표로 읽힌다', () => {
  renderTable();

  const table = screen.getByRole('table');

  expect(
    within(table)
      .getAllByRole('columnheader')
      .map((cell) => cell.textContent),
  ).toEqual(['항목', '내용']);
  expect(within(table).getByRole('cell', { name: 'DataGSM' })).toBeInTheDocument();
});

it('Figma 표 모양(칠·블러·머리줄 높이 40·본문 줄 48)을 쓴다', () => {
  renderTable();

  expect(screen.getByRole('table').parentElement).toHaveClass(
    'rounded',
    'bg-table-fill',
    'backdrop-blur-table',
  );
  expect(screen.getByRole('columnheader', { name: '항목' })).toHaveClass('h-10', 'w-30');
  expect(screen.getByRole('cell', { name: '프로젝트' })).toHaveClass('h-12');
});
