import { studentQueries } from '@datagsm/core/entities/student';
import { ApiError } from '@datagsm/core/shared/api';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, expect, it, vi } from 'vitest';

import { GraduateThirdGradeButton } from './GraduateThirdGradeButton';

const { post, toast } = vi.hoisted(() => ({
  post: vi.fn(),
  toast: Object.assign(vi.fn(), { error: vi.fn() }),
}));

vi.mock('@/shared/api', () => ({ post }));
vi.mock('@datagsm/core/shared/ui/toast', () => ({ toast }));

const respond = (graduatedCount: number) => ({
  status: '200 OK',
  code: 200,
  message: 'OK',
  data: { graduatedCount },
});

const openDialog = () => {
  const queryClient = new QueryClient();
  const invalidate = vi.spyOn(queryClient, 'invalidateQueries');
  render(
    <QueryClientProvider client={queryClient}>
      <GraduateThirdGradeButton />
    </QueryClientProvider>,
  );
  fireEvent.click(screen.getByRole('button', { name: '3학년 전체 졸업' }));
  return { invalidate };
};

const confirm = () => fireEvent.click(screen.getByRole('button', { name: '졸업 처리' }));

beforeEach(() => {
  vi.clearAllMocks();
});

it('확인 창에서 취소하면 요청하지 않는다', async () => {
  openDialog();
  expect(screen.getByRole('alertdialog')).toHaveTextContent('되돌릴 수 없습니다');
  fireEvent.click(screen.getByRole('button', { name: '취소' }));

  await waitFor(() => expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument());
  expect(post).not.toHaveBeenCalled();
});

it('확인하면 졸업 처리하고 창을 닫은 뒤 알리고 목록을 다시 받는다', async () => {
  post.mockResolvedValue(respond(72));
  const { invalidate } = openDialog();
  confirm();

  await waitFor(() => expect(toast).toHaveBeenCalledWith('3학년 학생을 졸업 처리했습니다'));
  expect(post).toHaveBeenCalledWith('/v1/students/graduate/third-grade', undefined, {
    timeout: 60_000,
  });
  expect(invalidate).toHaveBeenCalledWith({ queryKey: studentQueries.lists() });
  await waitFor(() => expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument());
});

it('3학년 학생이 없었으면 졸업했다고 알리지 않는다', async () => {
  post.mockResolvedValue(respond(0));
  openDialog();
  confirm();

  await waitFor(() =>
    expect(toast).toHaveBeenCalledWith('졸업 처리할 3학년 학생이 없습니다', expect.anything()),
  );
  expect(toast).toHaveBeenCalledTimes(1);
});

it('실패하면 창을 남겨 다시 시도할 수 있다', async () => {
  post.mockRejectedValue(
    new ApiError({ status: 500, code: 'ERR_BAD_RESPONSE', message: '서버 오류' }),
  );
  openDialog();
  confirm();

  await waitFor(() =>
    expect(toast.error).toHaveBeenCalledWith('3학년 학생을 졸업 처리하지 못했습니다', {
      description: '잠시 뒤 다시 시도하세요.',
    }),
  );
  expect(screen.getByRole('button', { name: '졸업 처리' })).toBeEnabled();
});
