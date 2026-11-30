import { type ChangeEvent } from 'react';

import { TrashIcon } from '@datagsm/core/shared/ui/icon';
import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { InputRow } from './InputRow';

describe('InputRow', () => {
  it('aria-label을 입력 이름으로 쓰고 라벨 줄은 그리지 않는다', () => {
    const { container } = render(<InputRow aria-label="리다이렉트 URL 1" placeholder="https://" />);

    expect(screen.getByRole('textbox', { name: '리다이렉트 URL 1' })).toHaveAttribute(
      'placeholder',
      'https://',
    );
    expect(container.querySelector('label')).toBeNull();
  });

  it('삭제 버튼은 어느 줄인지 담은 이름을 갖고 누르면 onRemove를 부른다', () => {
    const onRemove = vi.fn();
    render(<InputRow aria-label="리다이렉트 URL 2" onRemove={onRemove} />);
    const button = screen.getByRole('button', { name: '리다이렉트 URL 2 삭제' });

    fireEvent.click(button);

    expect(onRemove).toHaveBeenCalledOnce();
    expect(button).toHaveAttribute('type', 'button');
    expect(button).toHaveTextContent('삭제');
  });

  it('Figma 삭제 버튼: Ghost 버튼에 휴지통 아이콘과 삭제 글자', () => {
    const expected = render(<TrashIcon />)
      .container.querySelector('path')
      ?.getAttribute('d');
    render(<InputRow aria-label="리다이렉트 URL 1" onRemove={() => {}} />);
    const button = screen.getByRole('button', { name: '리다이렉트 URL 1 삭제' });

    expect(button.querySelector('path')).toHaveAttribute('d', expected);
    expect(button.querySelector('svg')).toHaveAttribute('aria-hidden', 'true');
    expect(button).toHaveClass('h-9', 'px-3.5', 'text-label-14', 'text-foreground');
    expect(button).not.toHaveClass('bg-subtle', 'bg-strong');
  });

  it('onRemove가 없으면 삭제 버튼을 그리지 않는다', () => {
    render(<InputRow aria-label="리다이렉트 URL 1" />);

    expect(screen.queryByRole('button')).toBeNull();
  });

  it('Figma 입력칸: 높이 48, 좌우 16, 1px line 선, body-16-regular이고 버튼과 8 간격으로 놓인다', () => {
    const { container } = render(<InputRow aria-label="리다이렉트 URL 1" onRemove={() => {}} />);
    const box = container.querySelector('.h-12');
    const button = screen.getByRole('button', { name: '리다이렉트 URL 1 삭제' });

    expect(box).toHaveClass(
      'h-12',
      'px-4',
      'rounded',
      'border',
      'border-line',
      'text-body-16-regular',
    );
    expect(box).not.toContainElement(button);
    expect(button.parentElement).toBe(box?.parentElement);
    expect(button.parentElement).toHaveClass('flex', 'items-center', 'gap-2');
  });

  it('error가 있으면 줄 아래에 alert로 보여 주고 input에 연결한다', () => {
    render(<InputRow aria-label="리다이렉트 URL 1" error="올바른 URL이 아닙니다" />);
    const input = screen.getByRole('textbox', { name: '리다이렉트 URL 1' });

    expect(input).toHaveAttribute('aria-invalid', 'true');
    expect(input).toHaveAccessibleDescription('올바른 URL이 아닙니다');
    expect(screen.getByRole('alert')).toHaveTextContent('올바른 URL이 아닙니다');
  });

  it('disabled면 입력과 삭제 버튼을 함께 잠근다', () => {
    const onRemove = vi.fn();
    render(<InputRow aria-label="리다이렉트 URL 1" onRemove={onRemove} disabled />);
    const button = screen.getByRole('button', { name: '리다이렉트 URL 1 삭제' });

    fireEvent.click(button);

    expect(screen.getByRole('textbox')).toBeDisabled();
    expect(button).toBeDisabled();
    expect(onRemove).not.toHaveBeenCalled();
  });

  it('React Hook Form register처럼 넘긴 name·onChange·onBlur·ref가 input에 닿는다', () => {
    const ref = vi.fn();
    const onChange = vi.fn((event: ChangeEvent<HTMLInputElement>) => event.target.value);
    const onBlur = vi.fn();
    render(
      <form aria-label="클라이언트">
        <InputRow
          name="redirectUris.0.value"
          onChange={onChange}
          onBlur={onBlur}
          ref={ref}
          aria-label="리다이렉트 URL 1"
          onRemove={() => {}}
        />
      </form>,
    );
    const input = screen.getByRole('textbox', { name: '리다이렉트 URL 1' });

    fireEvent.change(input, { target: { value: 'https://datagsm.kr/callback' } });
    fireEvent.blur(input);

    expect(ref).toHaveBeenCalledWith(input);
    expect(onChange).toHaveReturnedWith('https://datagsm.kr/callback');
    expect(onBlur).toHaveBeenCalledOnce();
    expect(
      new FormData(screen.getByRole('form', { name: '클라이언트' }) as HTMLFormElement).get(
        'redirectUris.0.value',
      ),
    ).toBe('https://datagsm.kr/callback');
  });

  it('className은 바깥 래퍼에 붙는다', () => {
    const { container } = render(<InputRow aria-label="리다이렉트 URL 1" className="w-128" />);

    expect(container.firstChild).toHaveClass('w-128');
    expect(screen.getByRole('textbox')).not.toHaveClass('w-128');
  });
});
