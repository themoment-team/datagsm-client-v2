import { useState } from 'react';

import { fireEvent, render, screen, within } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { Pagination } from './Pagination';

// 화면에 보이는 칸 글자를 순서대로 모은다(이전·다음 제외).
const visibleSlots = () =>
  within(screen.getByRole('navigation', { name: '페이지' }))
    .getAllByRole('listitem')
    .slice(1, -1)
    .map((item) => (item.querySelector('input') ? 'input' : item.textContent));

// onPageChange를 받아 page를 바꾸는 실제 사용 모양
const ControlledPagination = ({
  initialPage,
  totalPages,
}: {
  initialPage: number;
  totalPages: number;
}) => {
  const [page, setPage] = useState(initialPage);
  return <Pagination page={page} totalPages={totalPages} onPageChange={setPage} />;
};

describe('Pagination', () => {
  it('nav 목록으로 그리고 지금 쪽에 aria-current="page"를 붙인다', () => {
    render(<Pagination page={6} totalPages={16} onPageChange={vi.fn()} />);

    expect(visibleSlots()).toEqual(['1', '…', '5', '6', '7', '…', '16']);
    expect(screen.getByRole('button', { name: '6쪽' })).toHaveAttribute('aria-current', 'page');
    expect(screen.getByRole('button', { name: '5쪽' })).not.toHaveAttribute('aria-current');
  });

  // Figma WF/Pagination의 칸 크기·글자·지금 쪽 칠
  it('Figma 모양 클래스를 쓴다', () => {
    render(<Pagination page={2} totalPages={16} onPageChange={vi.fn()} />);

    expect(screen.getByRole('list')).toHaveClass('gap-1');
    expect(screen.getByRole('button', { name: '2쪽' })).toHaveClass(
      'h-8',
      'min-w-8',
      'rounded',
      'text-label-14',
      'bg-row-selected',
      'text-foreground',
    );
    expect(screen.getByRole('button', { name: '3쪽' })).toHaveClass(
      'text-foreground-muted',
      'hover:bg-row-hover',
      'hover:text-foreground',
    );
  });

  it('숫자를 누르면 그 쪽으로 onPageChange를 부르고, 지금 쪽은 다시 부르지 않는다', () => {
    const handlePageChange = vi.fn();
    render(<Pagination page={1} totalPages={16} onPageChange={handlePageChange} />);

    fireEvent.click(screen.getByRole('button', { name: '1쪽' }));
    fireEvent.click(screen.getByRole('button', { name: '16쪽' }));

    expect(handlePageChange).toHaveBeenCalledOnce();
    expect(handlePageChange).toHaveBeenCalledWith(16);
  });

  it('첫 쪽에서는 이전, 끝 쪽에서는 다음이 disabled다', () => {
    const handlePageChange = vi.fn();
    const { rerender } = render(
      <Pagination page={1} totalPages={16} onPageChange={handlePageChange} />,
    );

    expect(screen.getByRole('button', { name: '이전 쪽' })).toBeDisabled();
    fireEvent.click(screen.getByRole('button', { name: '다음 쪽' }));
    expect(handlePageChange).toHaveBeenLastCalledWith(2);

    rerender(<Pagination page={16} totalPages={16} onPageChange={handlePageChange} />);

    expect(screen.getByRole('button', { name: '다음 쪽' })).toBeDisabled();
    fireEvent.click(screen.getByRole('button', { name: '이전 쪽' }));
    expect(handlePageChange).toHaveBeenLastCalledWith(15);
  });

  it('totalPages가 1이면 1쪽 하나만 보이고 이전·다음 모두 disabled다', () => {
    render(<Pagination page={1} totalPages={1} onPageChange={vi.fn()} />);

    expect(visibleSlots()).toEqual(['1']);
    expect(screen.getByRole('button', { name: '이전 쪽' })).toBeDisabled();
    expect(screen.getByRole('button', { name: '다음 쪽' })).toBeDisabled();
  });

  it("'…'을 누르면 숫자 입력이 되고 Enter로 그 쪽으로 이동한다", () => {
    render(<ControlledPagination initialPage={1} totalPages={16} />);

    fireEvent.click(screen.getByRole('button', { name: '쪽 번호 입력(3~15쪽 생략)' }));
    const input = screen.getByRole('textbox', { name: '이동할 쪽 번호' });

    expect(input).toHaveFocus();
    expect(input).toHaveAttribute('inputmode', 'numeric');
    expect(visibleSlots()).toEqual(['1', '2', 'input', '16']);

    fireEvent.change(input, { target: { value: '8' } });
    fireEvent.keyDown(input, { key: 'Enter' });

    expect(screen.queryByRole('textbox')).not.toBeInTheDocument();
    expect(visibleSlots()).toEqual(['1', '…', '7', '8', '9', '…', '16']);
    expect(screen.getByRole('button', { name: '8쪽' })).toHaveAttribute('aria-current', 'page');
    expect(screen.getByRole('button', { name: '8쪽' })).toHaveFocus();
  });

  it('숫자가 아닌 글자는 입력되지 않는다', () => {
    render(<Pagination page={1} totalPages={16} onPageChange={vi.fn()} />);
    fireEvent.click(screen.getByRole('button', { name: /쪽 번호 입력/ }));
    const input = screen.getByRole('textbox', { name: '이동할 쪽 번호' });

    fireEvent.change(input, { target: { value: '1a2' } });

    expect(input).toHaveValue('12');
  });

  it("Esc는 취소하고 '…'으로 돌아가 포커스를 둔다", () => {
    const handlePageChange = vi.fn();
    render(<Pagination page={1} totalPages={16} onPageChange={handlePageChange} />);
    fireEvent.click(screen.getByRole('button', { name: /쪽 번호 입력/ }));
    const input = screen.getByRole('textbox', { name: '이동할 쪽 번호' });

    fireEvent.change(input, { target: { value: '8' } });
    fireEvent.keyDown(input, { key: 'Escape' });

    expect(screen.queryByRole('textbox')).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: /쪽 번호 입력/ })).toHaveFocus();
    expect(handlePageChange).not.toHaveBeenCalled();
  });

  it('다른 곳으로 포커스가 옮겨 가면 취소한다', () => {
    const handlePageChange = vi.fn();
    render(<Pagination page={1} totalPages={16} onPageChange={handlePageChange} />);
    fireEvent.click(screen.getByRole('button', { name: /쪽 번호 입력/ }));
    const input = screen.getByRole('textbox', { name: '이동할 쪽 번호' });

    fireEvent.change(input, { target: { value: '8' } });
    fireEvent.blur(input);

    expect(screen.queryByRole('textbox')).not.toBeInTheDocument();
    expect(handlePageChange).not.toHaveBeenCalled();
  });

  it.each(['', '0', '17'])(
    '범위 밖이거나 빈 값(%j)은 Enter로 이동하지 않고 입력을 남긴다',
    (value) => {
      const handlePageChange = vi.fn();
      render(<Pagination page={1} totalPages={16} onPageChange={handlePageChange} />);
      fireEvent.click(screen.getByRole('button', { name: /쪽 번호 입력/ }));
      const input = screen.getByRole('textbox', { name: '이동할 쪽 번호' });

      fireEvent.change(input, { target: { value } });
      fireEvent.keyDown(input, { key: 'Enter' });

      expect(handlePageChange).not.toHaveBeenCalled();
      const after = screen.getByRole('textbox', { name: '이동할 쪽 번호' });
      expect(after).toHaveAttribute('aria-invalid', 'true');
      expect(screen.getByRole('alert')).toHaveTextContent('1~16쪽 사이만 입력할 수 있습니다');
      expect(after).toHaveAccessibleDescription(
        '1~16쪽 중 하나를 입력하고 Enter를 누르세요 1~16쪽 사이만 입력할 수 있습니다',
      );
    },
  );

  it('입력은 처음부터 허용 범위를 설명으로 읽고, 다시 고치면 오류를 지운다', () => {
    render(<Pagination page={1} totalPages={16} onPageChange={vi.fn()} />);
    fireEvent.click(screen.getByRole('button', { name: /쪽 번호 입력/ }));
    const input = screen.getByRole('textbox', { name: '이동할 쪽 번호' });

    expect(input).toHaveAccessibleDescription('1~16쪽 중 하나를 입력하고 Enter를 누르세요');
    expect(input).not.toHaveAttribute('aria-invalid');

    fireEvent.change(input, { target: { value: '99' } });
    fireEvent.keyDown(input, { key: 'Enter' });
    fireEvent.change(input, { target: { value: '9' } });

    expect(input).not.toHaveAttribute('aria-invalid');
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });

  // router.push·startTransition처럼 page가 Enter 다음 렌더보다 늦게 바뀌는 경우다.
  it('page가 늦게 바뀌어도 이동한 쪽 버튼으로 포커스를 옮긴다', () => {
    const handlePageChange = vi.fn();
    const { rerender } = render(
      <Pagination page={6} totalPages={16} onPageChange={handlePageChange} />,
    );
    fireEvent.click(screen.getByRole('button', { name: '쪽 번호 입력(8~15쪽 생략)' }));
    const input = screen.getByRole('textbox', { name: '이동할 쪽 번호' });

    fireEvent.change(input, { target: { value: '12' } });
    fireEvent.keyDown(input, { key: 'Enter' });

    expect(handlePageChange).toHaveBeenCalledWith(12);
    // 아직 page=6인 렌더에서는 이전 쪽으로 포커스를 옮기지 않는다.
    expect(screen.getByRole('button', { name: '6쪽' })).not.toHaveFocus();

    rerender(<Pagination page={12} totalPages={16} onPageChange={handlePageChange} />);

    expect(screen.getByRole('button', { name: '12쪽' })).toHaveFocus();
  });

  it("앞뒤 '…'은 따로 입력으로 바뀐다", () => {
    render(<Pagination page={8} totalPages={16} onPageChange={vi.fn()} />);

    fireEvent.click(screen.getByRole('button', { name: '쪽 번호 입력(10~15쪽 생략)' }));

    expect(visibleSlots()).toEqual(['1', '…', '7', '8', '9', 'input', '16']);
    expect(screen.getByRole('button', { name: '쪽 번호 입력(2~6쪽 생략)' })).toBeInTheDocument();
  });
});
