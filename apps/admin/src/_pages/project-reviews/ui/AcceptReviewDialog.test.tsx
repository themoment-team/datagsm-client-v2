import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, expect, it, vi } from 'vitest';

import type { ReviewFailure } from '../api/getReviewFailure';
import type { ProjectReview, ReviewKind } from '../model/types';
import { AcceptReviewDialog } from './AcceptReviewDialog';

const { mutateAsync, getReviewFailure, getReviewKind } = vi.hoisted(() => ({
  mutateAsync: vi.fn(),
  getReviewFailure: vi.fn(),
  getReviewKind: vi.fn(),
}));
const toast = vi.hoisted(() => Object.assign(vi.fn(), { error: vi.fn() }));

vi.mock('@datagsm/core/shared/ui/toast', () => ({ toast }));
vi.mock('../api/useAcceptProjectReview', () => ({
  useAcceptProjectReview: () => ({ mutateAsync }),
}));
vi.mock('../api/getReviewFailure', () => ({ getReviewFailure }));
vi.mock('../api/projectReviewQueries', () => ({
  projectReviewQueries: { all: () => ['project-reviews'] },
}));
vi.mock('../lib/formatReview', () => ({ getReviewKind, getReviewName: () => 'GSM 버스' }));

// 이름과 종류는 formatReview를 바꿔 정하므로 신청 내용은 창이 직접 읽는 값만 채운다.
const review = { group: 'edit', request: { id: 3 } } as ProjectReview;
const target = { group: 'edit', id: 3 };

const renderDialog = () => {
  const queryClient = new QueryClient();
  const invalidateQueries = vi.spyOn(queryClient, 'invalidateQueries');
  const onClose = vi.fn();
  render(
    <QueryClientProvider client={queryClient}>
      <AcceptReviewDialog review={review} onClose={onClose} />
    </QueryClientProvider>,
  );
  return { onClose, invalidateQueries };
};

const button = (name: string) => screen.getByRole('button', { name });

beforeEach(() => {
  vi.resetAllMocks();
  getReviewKind.mockReturnValue('create');
});

it.each<[ReviewKind, string, string, string, string]>([
  ['create', '신청을', '공개 목록과 OpenAPI에 바로 나갑니다.', '승인', '신청을 승인했습니다'],
  ['update', '수정을', '바뀐 내용이 바로 공개됩니다.', '승인', '수정을 승인했습니다'],
  [
    'delete',
    '삭제를',
    '공개 목록과 OpenAPI에서 바로 빠집니다.',
    '삭제 승인',
    '삭제를 승인했습니다',
  ],
])(
  '%s: 종류에 맞는 문구로 묻고 승인하면 알림을 띄우고 닫는다',
  async (kind, object, description, confirmLabel, message) => {
    getReviewKind.mockReturnValue(kind);
    mutateAsync.mockResolvedValue(undefined);
    const { onClose } = renderDialog();

    expect(
      screen.getByRole('alertdialog', { name: `'GSM 버스' ${object} 승인할까요?` }),
    ).toBeInTheDocument();
    expect(screen.getByText(description)).toBeInTheDocument();
    expect(screen.queryAllByText('승인하면 되돌릴 수 없습니다.')).toHaveLength(
      kind === 'delete' ? 1 : 0,
    );

    fireEvent.click(button(confirmLabel));

    await waitFor(() => expect(onClose).toHaveBeenCalledOnce());
    expect(mutateAsync).toHaveBeenCalledExactlyOnceWith(target);
    expect(toast).toHaveBeenCalledExactlyOnceWith(message);
    expect(toast.error).not.toHaveBeenCalled();
  },
);

it.each<[ReviewFailure, string, string]>([
  ['processed', '이미 처리된 신청입니다', '목록을 다시 불러옵니다.'],
  [
    'duplicate-name',
    '같은 이름의 프로젝트가 있습니다',
    '신청을 거절하고 이름을 바꿔 다시 신청하게 하세요.',
  ],
  ['unknown', '요청을 처리하지 못했습니다', '잠시 뒤 다시 시도하세요.'],
])('%s 실패는 이유를 알리고 창을 닫는다', async (failure, title, description) => {
  const error = new Error('실패');
  mutateAsync.mockRejectedValue(error);
  getReviewFailure.mockResolvedValue(failure);
  const { onClose, invalidateQueries } = renderDialog();

  fireEvent.click(button('승인'));

  await waitFor(() => expect(onClose).toHaveBeenCalledOnce());
  expect(getReviewFailure).toHaveBeenCalledWith(expect.any(QueryClient), target, error);
  expect(toast.error).toHaveBeenCalledExactlyOnceWith(title, { description });
  expect(toast).not.toHaveBeenCalled();
  // 이미 처리된 신청일 때만 목록이 낡은 것이므로 다시 받는다.
  expect(invalidateQueries.mock.calls).toEqual(
    failure === 'processed' ? [[{ queryKey: ['project-reviews'] }]] : [],
  );
});

it('승인하는 동안과 실패 이유를 알아보는 동안 버튼을 막고 닫지 않는다', async () => {
  const request = Promise.withResolvers<void>();
  const failure = Promise.withResolvers<ReviewFailure>();
  mutateAsync.mockReturnValue(request.promise);
  getReviewFailure.mockReturnValue(failure.promise);
  const { onClose } = renderDialog();
  const expectBlocked = () => {
    expect(button('승인하는 중…')).toBeDisabled();
    expect(button('취소')).toBeDisabled();
    fireEvent.keyDown(screen.getByRole('alertdialog'), { key: 'Escape' });
    expect(onClose).not.toHaveBeenCalled();
  };

  fireEvent.click(button('승인'));
  expectBlocked();

  await act(async () => request.reject(new Error('실패')));
  expect(getReviewFailure).toHaveBeenCalledOnce();
  expectBlocked();

  await act(async () => failure.resolve('unknown'));
  expect(onClose).toHaveBeenCalledOnce();
});
