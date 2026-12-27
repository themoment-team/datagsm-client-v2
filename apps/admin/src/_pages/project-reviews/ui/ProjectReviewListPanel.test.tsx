import { useListPaging } from '@datagsm/core/shared/ui/list-table';
import { fireEvent, render, screen, within } from '@testing-library/react';
import type { ComponentProps } from 'react';
import { beforeEach, expect, it, vi } from 'vitest';

import type { ProjectReviewSummary } from '../model/types';
import { ProjectReviewListPanel } from './ProjectReviewListPanel';

vi.mock('../lib/formatReview', () => ({ formatReviewDate: () => '11월 18일' }));

const onGroupChange = vi.fn();
const onStatusChange = vi.fn();
const onRetry = vi.fn();
const onSelect = vi.fn();
// 목록 API에 보낼 행 수. ListTable을 그려야 정해진다.
const measuredSize = vi.fn();

const EDIT: ProjectReviewSummary = {
  group: 'edit',
  id: 1,
  kind: 'create',
  name: 'GSM 버스',
  iconUrl: null,
  requester: { name: '김유찬', studentNumber: 2107 },
  requestedAt: '2026-11-18T14:02:00',
  status: 'PENDING',
};
const DELETION: ProjectReviewSummary = {
  ...EDIT,
  group: 'deletion',
  kind: 'delete',
  name: '기숙사 점호',
  requester: null,
};

const Screen = (props: Partial<ComponentProps<typeof ProjectReviewListPanel>>) => {
  const paging = useListPaging({});
  measuredSize(paging.size);

  return (
    <ProjectReviewListPanel
      group="edit"
      status="PENDING"
      onGroupChange={onGroupChange}
      onStatusChange={onStatusChange}
      paging={paging}
      list={{ totalElements: 1, reviews: [EDIT] }}
      isError={false}
      onRetry={onRetry}
      selected={null}
      onSelect={onSelect}
      {...props}
    />
  );
};

const cellTexts = (rowName: RegExp) =>
  within(screen.getByRole('row', { name: rowName }))
    .getAllByRole('cell')
    .map((cell) => cell.textContent);

const expectFilters = () => {
  expect(screen.getByRole('combobox', { name: '상태' })).toBeEnabled();
  expect(screen.getByRole('combobox', { name: '종류' })).toBeEnabled();
};

beforeEach(() => {
  vi.clearAllMocks();
});

it('신청마다 이름, 종류, 신청자와 학번, 신청일, 상태를 보여 준다', () => {
  render(<Screen />);

  expect(screen.getByRole('heading', { level: 1, name: '프로젝트 심사' })).toBeInTheDocument();
  expect(cellTexts(/GSM 버스/)).toEqual([
    'GSM 버스',
    '신규',
    '김유찬2107',
    '11월 18일',
    '심사 대기',
  ]);
});

it('신청자 정보가 없으면 줄표로, 학번만 없으면 이름만 보여 준다', () => {
  render(
    <Screen
      list={{
        totalElements: 2,
        reviews: [DELETION, { ...EDIT, requester: { name: '김유찬', studentNumber: null } }],
      }}
    />,
  );

  expect(cellTexts(/기숙사 점호/)[2]).toBe('–');
  expect(cellTexts(/GSM 버스/)[2]).toBe('김유찬');
});

it('줄을 누르면 그 신청의 group과 id를 넘긴다', () => {
  render(<Screen list={{ totalElements: 1, reviews: [DELETION] }} />);
  fireEvent.click(screen.getByRole('button', { name: '기숙사 점호' }));

  expect(onSelect).toHaveBeenCalledExactlyOnceWith({ group: 'deletion', id: 1 });
});

it('id가 같아도 group이 다르면 고른 줄로 표시하지 않는다', () => {
  render(
    <Screen
      list={{ totalElements: 2, reviews: [EDIT, DELETION] }}
      selected={{ group: 'deletion', id: 1 }}
    />,
  );

  expect(screen.getByRole('button', { name: '기숙사 점호' })).toHaveAttribute(
    'aria-pressed',
    'true',
  );
  expect(screen.getByRole('button', { name: 'GSM 버스' })).toHaveAttribute('aria-pressed', 'false');
});

it('상태와 종류를 바꾸면 고른 값을 넘긴다', () => {
  render(<Screen />);
  expect(screen.getByRole('combobox', { name: '상태' })).toHaveDisplayValue('심사 대기');
  expect(screen.getByRole('combobox', { name: '종류' })).toHaveDisplayValue('신규·수정');

  fireEvent.change(screen.getByRole('combobox', { name: '상태' }), {
    target: { value: 'REJECTED' },
  });
  fireEvent.change(screen.getByRole('combobox', { name: '종류' }), {
    target: { value: 'deletion' },
  });

  expect(onStatusChange).toHaveBeenCalledExactlyOnceWith('REJECTED');
  expect(onGroupChange).toHaveBeenCalledExactlyOnceWith('deletion');
});

it('목록을 받기 전에도 표를 그려 행 수를 정한다', () => {
  render(<Screen list={undefined} />);

  expect(screen.getByRole('status')).toHaveTextContent('목록을 불러오는 중입니다.');
  expect(screen.getByRole('columnheader', { name: '신청자' })).toBeInTheDocument();
  expect(measuredSize).toHaveBeenLastCalledWith(17);
  expectFilters();
});

it.each([
  ['PENDING', '심사 대기 중인 신청이 없습니다'],
  ['ACCEPTED', '승인한 신청이 없습니다'],
  ['REJECTED', '거절한 신청이 없습니다'],
] as const)('%s 신청이 없으면 상태에 맞는 문구를 보여 주고 필터는 남긴다', (status, title) => {
  render(<Screen status={status} list={{ totalElements: 0, reviews: [] }} />);

  expect(screen.getByText(title)).toBeInTheDocument();
  expect(screen.queryByRole('table')).not.toBeInTheDocument();
  expectFilters();
});

it('지금 쪽의 행만 비었으면 빈 화면으로 바꾸지 않는다', () => {
  render(<Screen list={{ totalElements: 17, reviews: [] }} />);

  expect(screen.getByRole('table')).toBeInTheDocument();
});

it('불러오지 못하면 다시 시도할 수 있고 필터는 남는다', () => {
  render(<Screen list={undefined} isError />);

  expect(screen.getByText('신청 목록을 불러오지 못했습니다')).toBeInTheDocument();
  expectFilters();
  fireEvent.click(screen.getByRole('button', { name: '다시 시도' }));
  expect(onRetry).toHaveBeenCalledOnce();
});
