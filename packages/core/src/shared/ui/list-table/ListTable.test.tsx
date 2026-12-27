import { CheckboxOption } from '@datagsm/core/shared/ui/checkbox-option';
import { TableCell, TableRow } from '@datagsm/core/shared/ui/table';
import { act, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';

import { ListTable } from './ListTable';
import { useListPaging } from './useListPaging';
import { useListSelection } from './useListSelection';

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

const STUDENTS = Array.from({ length: 40 }, (_, id) => ({ id, name: `학생${id}` }));

const SelectScreen = ({
  grade = 1,
  isLoading = false,
  isPlaceholderData = false,
}: {
  grade?: number;
  isLoading?: boolean;
  isPlaceholderData?: boolean;
}) => {
  const paging = useListPaging({ grade });
  const { selected, getCheckboxProps } = useListSelection<(typeof STUDENTS)[number]>(
    { grade },
    isPlaceholderData,
  );
  const size = paging.size ?? 0;
  const rows = STUDENTS.slice(paging.page * size, (paging.page + 1) * size);

  return (
    <>
      <p data-testid="selected">{selected.map(({ name }) => name).join()}</p>
      <ListTable
        columns={[{ label: '이름' }, { label: '번호' }]}
        paging={paging}
        totalElements={isLoading || paging.size === null ? undefined : STUDENTS.length}
        selectAll={getCheckboxProps(rows)}
      >
        {rows.map((row) => (
          <TableRow key={row.id}>
            <TableCell>
              <CheckboxOption padding="none" label={row.name} {...getCheckboxProps([row])} />
            </TableCell>
            <TableCell>{row.id}</TableCell>
          </TableRow>
        ))}
      </ListTable>
    </>
  );
};

const checkbox = (name: string) => screen.getByRole('checkbox', { name });
const selectedNames = () => screen.getByTestId('selected').textContent;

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

it('selectAll을 넘기지 않은 표에는 체크박스가 없다', () => {
  render(<Screen total={100} />);

  expect(screen.queryByRole('checkbox')).not.toBeInTheDocument();
  expect(screen.getByRole('columnheader', { name: '이름' })).toBeInTheDocument();
});

it('첫 열 머리가 전체 선택으로 바뀌어도 열 이름은 남는다', () => {
  render(<SelectScreen />);

  expect(screen.getByRole('columnheader', { name: '이름' })).toContainElement(
    checkbox('전체 선택'),
  );
});

it('고른 행은 쪽을 넘겨도 남고, 다시 누르면 풀린다', () => {
  areaHeight = areaHeightFor(3);
  render(<SelectScreen />);
  fireEvent.click(checkbox('학생1'));
  fireEvent.click(screen.getByRole('button', { name: '다음 쪽' }));
  fireEvent.click(checkbox('학생4'));
  expect(selectedNames()).toBe('학생1,학생4');

  fireEvent.click(screen.getByRole('button', { name: '이전 쪽' }));
  expect(checkbox('학생1')).toBeChecked();
  expect(checkbox('학생0')).not.toBeChecked();

  fireEvent.click(checkbox('학생1'));
  expect(selectedNames()).toBe('학생4');
});

it('전체 선택은 지금 쪽만 고르고 풀며, 다른 쪽에서 고른 행은 그대로 둔다', () => {
  areaHeight = areaHeightFor(3);
  render(<SelectScreen />);
  fireEvent.click(checkbox('학생1'));
  expect(checkbox('전체 선택')).not.toBeChecked();

  // 이미 고른 행은 두 번 들어가지 않는다.
  fireEvent.click(checkbox('전체 선택'));
  expect(selectedNames()).toBe('학생1,학생0,학생2');
  expect(checkbox('전체 선택')).toBeChecked();

  fireEvent.click(screen.getByRole('button', { name: '다음 쪽' }));
  expect(checkbox('전체 선택')).not.toBeChecked();
  fireEvent.click(checkbox('전체 선택'));
  fireEvent.click(checkbox('전체 선택'));
  expect(selectedNames()).toBe('학생1,학생0,학생2');
});

it('필터가 바뀌면 선택이 풀리고, 이전 필터로 되돌려도 풀린 채다', () => {
  const { rerender } = render(<SelectScreen grade={1} />);
  fireEvent.click(checkbox('전체 선택'));
  expect(selectedNames()).not.toBe('');

  rerender(<SelectScreen grade={2} />);
  expect(selectedNames()).toBe('');
  expect(checkbox('전체 선택')).not.toBeChecked();

  rerender(<SelectScreen grade={1} />);
  expect(selectedNames()).toBe('');
});

it('이전 필터의 행을 보여 주는 동안에는 고를 수 없고, 새 응답이 오면 다시 고를 수 있다', () => {
  const { rerender } = render(<SelectScreen grade={1} />);

  rerender(<SelectScreen grade={2} isPlaceholderData />);
  expect(checkbox('학생1')).toBeDisabled();
  expect(checkbox('전체 선택')).toBeDisabled();

  rerender(<SelectScreen grade={2} />);
  fireEvent.click(checkbox('학생1'));
  expect(selectedNames()).toBe('학생1');
});

it('목록을 받기 전에는 전체 선택을 누를 수 없다', () => {
  render(<SelectScreen isLoading />);

  expect(checkbox('전체 선택')).toBeDisabled();
});
