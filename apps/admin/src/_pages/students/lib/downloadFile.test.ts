import { afterEach, expect, it, vi } from 'vitest';

import { downloadFile } from './downloadFile';

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
});

it('다운로드가 시작될 시간을 두고 주소를 폐기한다', () => {
  vi.useFakeTimers();
  URL.createObjectURL = vi.fn(() => 'blob:students');
  URL.revokeObjectURL = vi.fn();
  const click = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});

  downloadFile(new Blob(['xlsx']), '학생.xlsx');
  expect(click).toHaveBeenCalledOnce();
  vi.advanceTimersByTime(1_000);
  expect(URL.revokeObjectURL).not.toHaveBeenCalled();

  vi.runAllTimers();
  expect(URL.revokeObjectURL).toHaveBeenCalledExactlyOnceWith('blob:students');
});
