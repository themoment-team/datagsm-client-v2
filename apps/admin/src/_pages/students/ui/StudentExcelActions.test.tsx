import { studentQueries } from '@datagsm/core/entities/student';
import { ApiError } from '@datagsm/core/shared/api';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';

import { StudentExcelActions } from './StudentExcelActions';

const { get, post, toast } = vi.hoisted(() => ({
  get: vi.fn(),
  post: vi.fn(),
  toast: Object.assign(vi.fn(), { error: vi.fn(), close: vi.fn() }),
}));

vi.mock('@/shared/api', () => ({ get, post }));
vi.mock('@datagsm/core/shared/ui/toast', () => ({ toast }));

const file = new File(['excel'], '학생.xlsx');

const renderActions = () => {
  const queryClient = new QueryClient();
  const invalidate = vi.spyOn(queryClient, 'invalidateQueries');
  render(
    <QueryClientProvider client={queryClient}>
      <StudentExcelActions />
    </QueryClientProvider>,
  );
  return { invalidate };
};

const pickFile = () =>
  fireEvent.change(screen.getByLabelText('학생 Excel 파일'), { target: { files: [file] } });

beforeEach(() => {
  vi.clearAllMocks();
  toast.mockReturnValue('progress');
});

afterEach(() => {
  vi.restoreAllMocks();
  vi.useRealTimers();
});

it('고른 파일을 올리는 동안 버튼을 막고, 끝나면 알리고 목록을 다시 받는다', async () => {
  let finish: (response: unknown) => void = () => {};
  post.mockReturnValue(new Promise((resolve) => (finish = resolve)));
  const { invalidate } = renderActions();
  pickFile();

  const button = screen.getByRole('button', { name: 'Excel 업로드' });
  await waitFor(() => expect(button).toBeDisabled());
  expect(toast).toHaveBeenCalledWith(
    'Excel을 업로드하는 중입니다',
    expect.objectContaining({ timeout: 0 }),
  );
  const [url, body, config] = post.mock.lastCall!;
  expect(url).toBe('/v1/students/imports');
  expect((body as FormData).get('file')).toMatchObject({ name: '학생.xlsx' });
  expect(config.timeout).toBeGreaterThan(10_000);

  finish({ status: '200 OK', code: 200, message: '엑셀 업로드 성공' });
  await waitFor(() => expect(toast).toHaveBeenCalledWith('Excel로 학생 정보를 수정했습니다'));
  expect(toast.close).toHaveBeenCalledWith('progress');
  expect(invalidate).toHaveBeenCalledWith({ queryKey: studentQueries.lists() });
  await waitFor(() => expect(button).toBeEnabled());
});

it('업로드가 거절되면 서버 문구를 알리고 진행 토스트를 닫는다', async () => {
  const message = '엑셀 파일에 중복된 학번이 존재합니다.';
  post.mockRejectedValue(new ApiError({ status: 400, code: 'ERR_BAD_REQUEST', message }));
  renderActions();
  pickFile();

  await waitFor(() => expect(toast.error).toHaveBeenCalledWith(message));
  expect(toast.close).toHaveBeenCalledWith('progress');
});

it('파일 고르기를 취소하면 아무것도 보내지 않는다', () => {
  renderActions();
  fireEvent.change(screen.getByLabelText('학생 Excel 파일'), { target: { files: [] } });

  expect(post).not.toHaveBeenCalled();
  expect(toast).not.toHaveBeenCalled();
});

it('받은 파일을 한국 날짜가 붙은 이름으로 저장하고 object URL을 해제한다', async () => {
  vi.useFakeTimers({ toFake: ['Date'], now: new Date('2026-12-27T16:00:00Z') });
  const blob = new Blob(['excel']);
  get.mockResolvedValue(blob);
  // jsdom에는 object URL이 없다.
  URL.createObjectURL = vi.fn(() => 'blob:students');
  URL.revokeObjectURL = vi.fn();
  let saved = '';
  vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(function (
    this: HTMLAnchorElement,
  ) {
    saved = `${this.href} ${this.download}`;
  });
  renderActions();
  fireEvent.click(screen.getByRole('button', { name: 'Excel 다운로드' }));

  await waitFor(() => expect(URL.revokeObjectURL).toHaveBeenCalledWith('blob:students'));
  expect(get).toHaveBeenCalledWith('/v1/students/exports/excel', {
    responseType: 'blob',
    timeout: 60_000,
  });
  expect(URL.createObjectURL).toHaveBeenCalledWith(blob);
  expect(saved).toBe('blob:students 학생_현황_20261228.xlsx');
});

it('다운로드에 실패하면 4xx여도 정한 문구로 알린다', async () => {
  get.mockRejectedValue(
    new ApiError({ status: 403, code: 'ERR_BAD_REQUEST', message: 'Request failed' }),
  );
  renderActions();
  fireEvent.click(screen.getByRole('button', { name: 'Excel 다운로드' }));

  await waitFor(() =>
    expect(toast.error).toHaveBeenCalledWith('Excel을 다운로드하지 못했습니다', {
      description: '잠시 뒤 다시 시도하세요.',
    }),
  );
  expect(await screen.findByRole('button', { name: 'Excel 다운로드' })).toBeEnabled();
});
