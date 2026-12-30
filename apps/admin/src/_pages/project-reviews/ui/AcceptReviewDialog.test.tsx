import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, expect, it, vi } from 'vitest';

import type { ReviewFailure } from '../api/getReviewFailure';
import type { ProjectReview, ReviewKind } from '../model/types';
import { AcceptReviewDialog } from './AcceptReviewDialog';

const { mutateAsync, getReviewFailure, getReviewKind, useReviewName } = vi.hoisted(() => ({
  useReviewName: vi.fn(),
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
  projectReviewQueries: {
    all: () => ['project-reviews'],
    lists: () => ['project-reviews', 'list'],
  },
}));
vi.mock('../api/useReviewName', () => ({ useReviewName }));
vi.mock('../lib/formatReview', () => ({ getReviewKind }));

// 이름과 종류는 위에서 바꿔 정하므로 신청 내용은 창이 직접 읽는 값만 채운다.
const review = { group: 'edit', request: { id: 3 } } as ProjectReview;
const target = { group: 'edit', id: 3 };

const renderDialog = () => {
  const queryClient = new QueryClient();
  const refetchQueries = vi.spyOn(queryClient, 'refetchQueries');
  const onClose = vi.fn();
  const onDone = vi.fn();
  render(
    <QueryClientProvider client={queryClient}>
      <AcceptReviewDialog review={review} onClose={onClose} onDone={onDone} />
    </QueryClientProvider>,
  );
  return { onClose, onDone, refetchQueries };
};

const button = (name: string) => screen.getByRole('button', { name });

beforeEach(() => {
  vi.resetAllMocks();
  getReviewKind.mockReturnValue('create');
  useReviewName.mockReturnValue({ name: 'GSM 버스', previousName: null, isUnverified: false });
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
    const { onClose, onDone } = renderDialog();

    expect(
      screen.getByRole('alertdialog', { name: `'GSM 버스' ${object} 승인할까요?` }),
    ).toBeInTheDocument();
    expect(screen.getByText(description)).toBeInTheDocument();
    expect(screen.queryAllByText('승인하면 되돌릴 수 없습니다.')).toHaveLength(
      kind === 'delete' ? 1 : 0,
    );

    fireEvent.click(button(confirmLabel));

    await waitFor(() => expect(onDone).toHaveBeenCalledOnce());
    expect(onClose).not.toHaveBeenCalled();
    expect(mutateAsync).toHaveBeenCalledExactlyOnceWith(review);
    expect(toast).toHaveBeenCalledExactlyOnceWith(message);
    expect(toast.error).not.toHaveBeenCalled();
  },
);

it('삭제할 프로젝트의 이름이 신청 뒤에 바뀌었으면 두 이름을 함께 보여 준다', () => {
  getReviewKind.mockReturnValue('delete');
  useReviewName.mockReturnValue({ name: '새 이름', previousName: '옛 이름', isUnverified: false });
  renderDialog();

  expect(
    screen.getByRole('alertdialog', { name: "'새 이름' 삭제를 승인할까요?" }),
  ).toBeInTheDocument();
  expect(screen.getByText('신청할 때 이름: 옛 이름')).toBeInTheDocument();
});

it('지금 이름을 확인하지 못했으면 알린다', () => {
  useReviewName.mockReturnValue({ name: '옛 이름', previousName: null, isUnverified: true });
  renderDialog();

  expect(screen.getByText(/지금 이름을 확인하지 못해/)).toBeInTheDocument();
});

it.each<[ReviewFailure, string, string]>([
  [
    'changed',
    '신청 내용이 바뀌었습니다',
    '학생이 다시 신청했습니다. 새 내용을 확인한 뒤 처리하세요.',
  ],
  ['missing', '신청을 찾을 수 없습니다', '목록을 다시 불러옵니다.'],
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
  const { onClose, onDone, refetchQueries } = renderDialog();
  // 더 처리할 수 없는 신청일 때만 다른 신청으로 옮긴다.
  const [called, notCalled] =
    failure === 'processed' || failure === 'missing' ? [onDone, onClose] : [onClose, onDone];

  fireEvent.click(button('승인'));

  await waitFor(() => expect(called).toHaveBeenCalledOnce());
  expect(notCalled).not.toHaveBeenCalled();
  expect(getReviewFailure).toHaveBeenCalledWith(expect.any(QueryClient), 'accept', target, error);
  expect(toast.error).toHaveBeenCalledExactlyOnceWith(title, { description });
  expect(toast).not.toHaveBeenCalled();
  // 화면의 신청이 서버와 달라진 실패일 때만 목록을 다시 받는다.
  expect(refetchQueries).toHaveBeenCalledTimes(
    failure === 'unknown' || failure === 'duplicate-name' ? 0 : 1,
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
