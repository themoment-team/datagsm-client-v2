import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, expect, it, vi } from 'vitest';

import type { ReviewFailure } from '../api/getReviewFailure';
import type { ProjectReview } from '../model/types';
import { RejectReviewDialog } from './RejectReviewDialog';

const { mutateAsync, getReviewFailure } = vi.hoisted(() => ({
  mutateAsync: vi.fn(),
  getReviewFailure: vi.fn(),
}));
const toast = vi.hoisted(() => Object.assign(vi.fn(), { error: vi.fn() }));

vi.mock('@datagsm/core/shared/ui/toast', () => ({ toast }));
vi.mock('../api/useRejectProjectReview', () => ({
  useRejectProjectReview: () => ({ mutateAsync }),
}));
vi.mock('../api/getReviewFailure', () => ({ getReviewFailure }));
vi.mock('../api/projectReviewQueries', () => ({
  projectReviewQueries: { all: () => ['project-reviews'] },
}));
vi.mock('../lib/formatReview', () => ({ getReviewName: () => 'Hello, GSM' }));

// 이름은 formatReview를 바꿔 정하므로 신청 내용은 창이 직접 읽는 값만 채운다.
const review = { group: 'deletion', request: { id: 5 } } as ProjectReview;

const renderDialog = () => {
  const queryClient = new QueryClient();
  const invalidateQueries = vi.spyOn(queryClient, 'invalidateQueries');
  const onClose = vi.fn();
  render(
    <QueryClientProvider client={queryClient}>
      <RejectReviewDialog review={review} onClose={onClose} />
    </QueryClientProvider>,
  );
  return { onClose, invalidateQueries };
};

const button = (name: string) => screen.getByRole('button', { name });
const reasonField = () => screen.getByRole('textbox', { name: '거절 사유' });
const typeReason = (value: string) => fireEvent.change(reasonField(), { target: { value } });

beforeEach(() => {
  vi.resetAllMocks();
});

it('사유가 비었거나 공백뿐이면 거절 버튼을 막는다', () => {
  renderDialog();

  expect(
    screen.getByRole('dialog', { name: "'Hello, GSM' 신청을 거절할까요?" }),
  ).toBeInTheDocument();
  expect(button('거절')).toBeDisabled();
  typeReason('   ');
  expect(button('거절')).toBeDisabled();
  typeReason('저장소가 비공개입니다.');
  expect(button('거절')).toBeEnabled();
});

it('앞뒤 공백을 뗀 사유를 보내고 알림을 띄운 뒤 닫는다', async () => {
  mutateAsync.mockResolvedValue(undefined);
  const { onClose } = renderDialog();

  typeReason('  저장소가 비공개입니다.  ');
  fireEvent.click(button('거절'));

  await waitFor(() => expect(onClose).toHaveBeenCalledOnce());
  expect(mutateAsync).toHaveBeenCalledExactlyOnceWith({
    group: 'deletion',
    id: 5,
    reason: '저장소가 비공개입니다.',
  });
  expect(toast).toHaveBeenCalledExactlyOnceWith('신청을 거절했습니다');
});

it('500자를 넘으면 버튼은 두고 제출할 때 칸 아래에 알린다', async () => {
  const { onClose } = renderDialog();

  typeReason('가'.repeat(501));
  expect(button('거절')).toBeEnabled();
  fireEvent.click(button('거절'));

  expect(await screen.findByText('거절 사유는 500자까지 쓸 수 있습니다')).toBeInTheDocument();
  expect(reasonField()).toBeInvalid();
  expect(mutateAsync).not.toHaveBeenCalled();
  expect(onClose).not.toHaveBeenCalled();
});

// 이름 중복 알림은 거절하라고 안내하므로 거절에서는 그 밖의 실패와 같은 알림을 쓴다.
it.each<ReviewFailure>(['unknown', 'duplicate-name'])(
  '%s 실패면 창과 적은 사유를 남기고 다시 보낼 수 있다',
  async (failure) => {
    mutateAsync.mockRejectedValue(new Error('실패'));
    getReviewFailure.mockResolvedValue(failure);
    const { onClose, invalidateQueries } = renderDialog();

    typeReason('저장소가 비공개입니다.');
    fireEvent.click(button('거절'));

    await waitFor(() => expect(button('거절')).toBeEnabled());
    expect(toast.error).toHaveBeenCalledExactlyOnceWith('요청을 처리하지 못했습니다', {
      description: '잠시 뒤 다시 시도하세요.',
    });
    expect(reasonField()).toHaveValue('저장소가 비공개입니다.');
    expect(onClose).not.toHaveBeenCalled();
    expect(invalidateQueries).not.toHaveBeenCalled();
  },
);

it('이미 처리된 신청이면 알리고 닫은 뒤 목록을 다시 받는다', async () => {
  mutateAsync.mockRejectedValue(new Error('실패'));
  getReviewFailure.mockResolvedValue('processed');
  const { onClose, invalidateQueries } = renderDialog();

  typeReason('저장소가 비공개입니다.');
  fireEvent.click(button('거절'));

  await waitFor(() => expect(onClose).toHaveBeenCalledOnce());
  expect(toast.error).toHaveBeenCalledExactlyOnceWith('이미 처리된 신청입니다', {
    description: '목록을 다시 불러옵니다.',
  });
  expect(invalidateQueries).toHaveBeenCalledExactlyOnceWith({ queryKey: ['project-reviews'] });
});

it('거절하는 동안 버튼을 막고 닫지 않으며 한 번만 보낸다', async () => {
  const request = Promise.withResolvers<void>();
  mutateAsync.mockReturnValue(request.promise);
  const { onClose } = renderDialog();

  typeReason('저장소가 비공개입니다.');
  fireEvent.click(button('거절'));

  expect(button('거절하는 중…')).toBeDisabled();
  expect(button('취소')).toBeDisabled();
  fireEvent.click(button('거절하는 중…'));
  fireEvent.click(button('닫기'));
  fireEvent.keyDown(reasonField(), { key: 'Escape' });
  expect(onClose).not.toHaveBeenCalled();

  await act(async () => request.resolve());
  expect(mutateAsync).toHaveBeenCalledOnce();
  expect(onClose).toHaveBeenCalledOnce();
});
