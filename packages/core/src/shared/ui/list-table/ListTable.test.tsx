import { TableCell, TableRow } from '@datagsm/core/shared/ui/table';
import { act, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';

import { ListTable } from './ListTable';
import { useListPaging } from './useListPaging';

const HEAD = 40;
const ROW = 48;
const areaHeightFor = (rows: number) => HEAD + ROW * rows + 8;

let areaHeight = 0;
let notifyResize = () => {};
// 목록 API에 보낼 값. size를 재기 전에는 요청하지 않는다.
const request = vi.fn();

const resizeTo = (height: number) => {
  areaHeight = height;
  act(() => notifyResize());
};

const wait = (ms: number) => {
  act(() => {
    vi.advanceTimersByTime(ms);
  });
};

const currentPage = () =>
  screen.getAllByRole('button').find((button) => button.getAttribute('aria-current') === 'page')
    ?.textContent;

const Screen = ({ grade = 1, total }: { grade?: number; total?: number }) => {
  const paging = useListPaging({ grade });
  if (paging.size !== null) request(paging.page, paging.size);

  return (
    <ListTable columns={[{ label: '이름' }]} paging={paging} totalElements={total}>
      <TableRow>
        <TableCell>김학생</TableCell>
      </TableRow>
    </ListTable>
  );
};

beforeEach(() => {
  vi.useFakeTimers();
  request.mockClear();
  areaHeight = areaHeightFor(17);
  vi.stubGlobal(
    'ResizeObserver',
    vi.fn(function (this: ResizeObserver, callback: ResizeObserverCallback) {
      notifyResize = () => callback([], this);
      this.observe = vi.fn();
      this.disconnect = vi.fn();
    }),
  );
  vi.spyOn(HTMLElement.prototype, 'clientHeight', 'get').mockImplementation(() => areaHeight);
  vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockImplementation(function (
    this: HTMLElement,
  ) {
    return { height: this.tagName === 'THEAD' ? HEAD : ROW } as DOMRect;
  });
});

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

it('표 영역 높이로 행 수를 정하고, 목록을 받기 전에는 그만큼 스켈레톤을 그린다', () => {
  const { rerender } = render(<Screen />);

  expect(request).toHaveBeenLastCalledWith(0, 17);
  expect(screen.getByRole('status')).toHaveTextContent('목록을 불러오는 중입니다.');
  expect(screen.getAllByRole('row')).toHaveLength(1 + 17);

  rerender(<Screen total={100} />);

  expect(screen.queryByRole('status')).not.toBeInTheDocument();
  expect(screen.getByRole('cell', { name: '김학생' })).toBeInTheDocument();
});

it('영역이 한 줄보다 낮아도 한 줄은 요청한다', () => {
  areaHeight = 10;
  render(<Screen total={100} />);

  expect(request).toHaveBeenLastCalledWith(0, 1);
});

it('높이를 잴 수 없으면 Figma 행 수를 쓴다', () => {
  vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockReturnValue({
    height: 0,
  } as DOMRect);
  render(<Screen total={100} />);

  expect(request).toHaveBeenLastCalledWith(0, 17);
});

it('크기를 바꾸는 동안에는 그대로 두고, 멈추면 보던 행이 들어 있는 쪽으로 다시 맞춘다', () => {
  render(<Screen total={100} />);
  fireEvent.click(screen.getByRole('button', { name: '다음 쪽' }));
  fireEvent.click(screen.getByRole('button', { name: '다음 쪽' }));
  expect(request).toHaveBeenLastCalledWith(2, 17); // 첫 행은 34번

  request.mockClear();
  resizeTo(areaHeightFor(14));
  wait(150);
  resizeTo(areaHeightFor(10));
  wait(150);
  expect(request).not.toHaveBeenCalled();

  wait(50);
  expect(request).toHaveBeenLastCalledWith(3, 10); // 30~39번
  expect(request).not.toHaveBeenCalledWith(expect.anything(), 14);
  expect(currentPage()).toBe('4');

  // 원래 크기로 돌아오면 원래 쪽이다.
  resizeTo(areaHeightFor(17));
  wait(200);
  expect(request).toHaveBeenLastCalledWith(2, 17);
});

it('필터가 바뀌면 첫 쪽으로 돌아가고, 이전 필터로 되돌려도 첫 쪽이다', () => {
  const { rerender } = render(<Screen grade={1} total={100} />);
  fireEvent.click(screen.getByRole('button', { name: '다음 쪽' }));
  expect(currentPage()).toBe('2');

  rerender(<Screen grade={2} total={100} />);
  expect(currentPage()).toBe('1');

  rerender(<Screen grade={1} total={100} />);
  expect(currentPage()).toBe('1');
});

it('전체 개수가 줄어 보던 쪽이 없어지면 마지막 쪽으로 옮긴다', () => {
  const { rerender } = render(<Screen total={35} />);
  fireEvent.click(screen.getByRole('button', { name: '3쪽' }));

  rerender(<Screen total={34} />);

  expect(request).toHaveBeenLastCalledWith(1, 17);
  expect(currentPage()).toBe('2');
});
