'use client';

import { type ComponentProps, useEffect, useRef } from 'react';

import { CheckboxOption } from '@datagsm/core/shared/ui/checkbox-option';
import { Pagination } from '@datagsm/core/shared/ui/pagination';
import { Skeleton } from '@datagsm/core/shared/ui/skeleton';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeaderCell,
  TableRow,
} from '@datagsm/core/shared/ui/table';

import type { ListPaging } from './useListPaging';

// Figma 1080 화면의 행 수(880:2843). 높이를 재기 전 스켈레톤과, 높이를 잴 수 없는 곳(jsdom)에서 쓴다.
const FIGMA_ROWS = 17;
// 창 크기를 바꾸는 동안 목록을 계속 요청하지 않도록 크기가 멈춘 뒤에 다시 잰다.
const RESIZE_DELAY = 200;

interface ListTableProps {
  columns: { label: string; className?: string }[];
  paging: ListPaging;
  // 서버가 준 전체 개수. 받기 전(undefined)에는 스켈레톤을 그린다.
  totalElements: number | undefined;
  // 행을 고르는 표에만 넘긴다: useListSelection의 getCheckboxProps(지금 쪽의 행).
  // 첫 열 머리가 '전체 선택' 체크박스로 바뀐다(Figma 884:8487). 줄마다 첫 칸의 체크박스는 children이 그린다.
  selectAll?: Pick<ComponentProps<'input'>, 'checked' | 'disabled' | 'onChange'>;
  // 본문 줄(TableRow). 줄 높이는 모두 같아야 하므로 칸 글자는 줄바꿈하지 않고 줄인다.
  children?: React.ReactNode;
}

// 관리자 목록 표와 그 아래 쪽 번호(Figma 1089:51368). 스크롤 없이 Panel fill 본문의 남은 높이를 채우고, 그 높이로 행 수를 정한다.
// 쪽 수는 서버의 totalPages 대신 totalElements로 계산한다. 행 수를 바꾼 직후 이전 응답을 보여 주는 동안에도 맞는다.
// 행 수를 재고 없어진 쪽에서 옮기는 일을 이 컴포넌트가 하므로, 응답을 받기 전에도 그려야 한다.
// EmptyState로 바꾸는 것은 totalElements === 0이거나 불러오기에 실패했을 때뿐이다(지금 쪽의 행이 비었는지로 판단하지 않는다).
export const ListTable = ({
  columns,
  paging,
  totalElements,
  selectAll,
  children,
}: ListTableProps) => {
  const { page, size, setPage, setSize } = paging;
  const areaRef = useRef<HTMLDivElement>(null);

  const isLoading = totalElements === undefined;
  const totalPages = Math.max(1, Math.ceil((totalElements ?? 0) / (size ?? FIGMA_ROWS)));
  const isPastEnd = !isLoading && page >= totalPages;

  // window resize가 아니라 표 영역을 본다. 제목이 두 줄이 되는 등 창 크기 말고도 높이가 바뀔 수 있다.
  useEffect(() => {
    const area = areaRef.current;
    if (!area) return;

    const measure = () => {
      const headHeight = area.querySelector('thead')?.getBoundingClientRect().height ?? 0;
      const rowHeight = area.querySelector('tbody > tr')?.getBoundingClientRect().height;
      if (!rowHeight) {
        setSize((current) => current ?? FIGMA_ROWS);
        return;
      }
      setSize(Math.max(1, Math.floor((area.clientHeight - headHeight) / rowHeight)));
    };

    measure();
    if (typeof ResizeObserver === 'undefined') return;
    let timer: ReturnType<typeof setTimeout>;
    const observer = new ResizeObserver(() => {
      clearTimeout(timer);
      timer = setTimeout(measure, RESIZE_DELAY);
    });
    observer.observe(area);
    return () => {
      clearTimeout(timer);
      observer.disconnect();
    };
  }, [setSize]);

  // 마지막 쪽의 항목이 모두 삭제되는 등 보던 쪽이 없어지면 남은 마지막 쪽으로 옮긴다.
  useEffect(() => {
    if (isPastEnd) setPage(totalPages - 1);
  }, [isPastEnd, setPage, totalPages]);

  return (
    <div className="flex flex-1 flex-col gap-2">
      {isLoading && (
        <p role="status" className="sr-only">
          목록을 불러오는 중입니다.
        </p>
      )}
      {/* 표를 absolute로 띄워 그려진 행이 재는 높이를 밀어 올리지 않게 한다. 최소 높이는 머리줄과 한 줄이다. */}
      <div ref={areaRef} className="relative min-h-22 flex-1">
        <div className="absolute inset-0 overflow-hidden">
          <Table className="[&_td]:truncate">
            <TableHead>
              <TableRow>
                {columns.map(({ label, className }, index) => (
                  // 첫 열 머리가 '전체 선택'으로 바뀌어도 화면 리더에는 열 이름을 알린다.
                  <TableHeaderCell
                    key={label}
                    aria-label={selectAll && index === 0 ? label : undefined}
                    className={className}
                  >
                    {selectAll && index === 0 ? (
                      <CheckboxOption
                        padding="none"
                        label="전체 선택"
                        {...selectAll}
                        disabled={isLoading || selectAll.disabled}
                      />
                    ) : (
                      label
                    )}
                  </TableHeaderCell>
                ))}
              </TableRow>
            </TableHead>
            <TableBody>
              {isLoading
                ? Array.from({ length: size ?? FIGMA_ROWS }, (_, index) => (
                    <TableRow key={index}>
                      {columns.map(({ label, className }) => (
                        // 화면 폭에 따라 열을 숨기는 className이 머리와 함께 듣게 한다.
                        <TableCell key={label} className={className}>
                          <Skeleton className="h-4" />
                        </TableCell>
                      ))}
                    </TableRow>
                  ))
                : children}
            </TableBody>
          </Table>
        </div>
      </div>
      <Pagination
        page={page + 1}
        totalPages={totalPages}
        onPageChange={(next) => setPage(next - 1)}
        className="justify-center"
      />
    </div>
  );
};
