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
  projectReviewQueries: {
    all: () => ['project-reviews'],
    lists: () => ['project-reviews', 'list'],
  },
}));
vi.mock('../api/useReviewName', () => ({ useReviewName: () => ({ name: 'Hello, GSM' }) }));

// 이름은 위에서 바꿔 정하므로 신청 내용은 창이 직접 읽는 값만 채운다.
const review = { group: 'deletion', request: { id: 5 } } as ProjectReview;

const renderDialog = () => {
  const queryClient = new QueryClient();
  const refetchQueries = vi.spyOn(queryClient, 'refetchQueries');
  const onClose = vi.fn();
  const onDone = vi.fn();
  render(
    <QueryClientProvider client={queryClient}>
      <RejectReviewDialog review={review} onClose={onClose} onDone={onDone} />
    </QueryClientProvider>,
  );
  return { onClose, onDone, refetchQueries };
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
  const { onDone } = renderDialog();

  typeReason('  저장소가 비공개입니다.  ');
  fireEvent.click(button('거절'));

  await waitFor(() => expect(onDone).toHaveBeenCalledOnce());
  expect(mutateAsync).toHaveBeenCalledExactlyOnceWith({
    review,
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

it('다시 보낼 수 있는 실패면 창과 적은 사유를 남긴다', async () => {
  mutateAsync.mockRejectedValue(new Error('실패'));
  getReviewFailure.mockResolvedValue('unknown');
  const { onClose, onDone, refetchQueries } = renderDialog();

  typeReason('저장소가 비공개입니다.');
  fireEvent.click(button('거절'));

  await waitFor(() => expect(toast.error).toHaveBeenCalledOnce());
  await waitFor(() => expect(button('거절')).toBeEnabled());
  expect(toast.error).toHaveBeenCalledWith('요청을 처리하지 못했습니다', {
    description: '잠시 뒤 다시 시도하세요.',
  });
  expect(reasonField()).toHaveValue('저장소가 비공개입니다.');
  expect(onClose).not.toHaveBeenCalled();
  expect(onDone).not.toHaveBeenCalled();
  expect(refetchQueries).not.toHaveBeenCalled();
});

it.each<[ReviewFailure, string]>([
  ['processed', '이미 처리된 신청입니다'],
  ['missing', '신청을 찾을 수 없습니다'],
  ['changed', '신청 내용이 바뀌었습니다'],
])('%s 실패면 목록을 다시 받고 알린 뒤 닫는다', async (failure, title) => {
  const error = new Error('실패');
  mutateAsync.mockRejectedValue(error);
  getReviewFailure.mockResolvedValue(failure);
  const { onClose, onDone, refetchQueries } = renderDialog();
  // 내용만 바뀐 신청은 새 내용을 보도록 그대로 둔다.
  const [called, notCalled] = failure === 'changed' ? [onClose, onDone] : [onDone, onClose];

  typeReason('저장소가 비공개입니다.');
  fireEvent.click(button('거절'));

  await waitFor(() => expect(called).toHaveBeenCalledOnce());
  expect(notCalled).not.toHaveBeenCalled();
  expect(getReviewFailure).toHaveBeenCalledWith(
    expect.any(QueryClient),
    'reject',
    { group: 'deletion', id: 5 },
    error,
  );
  expect(toast.error).toHaveBeenCalledExactlyOnceWith(title, expect.anything());
  expect(refetchQueries).toHaveBeenCalledOnce();
});

it('거절하는 동안 버튼을 막고 닫지 않으며 한 번만 보낸다', async () => {
  const request = Promise.withResolvers<void>();
  mutateAsync.mockReturnValue(request.promise);
  const { onClose, onDone } = renderDialog();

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
  expect(onDone).toHaveBeenCalledOnce();
});
