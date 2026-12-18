import { fireEvent, render, screen } from '@testing-library/react';
import { expect, it, vi } from 'vitest';

import { SearchField } from './SearchField';

it('label을 입력칸 이름과 placeholder로 쓰고 입력값을 onChange로 넘긴다', () => {
  const onChange = vi.fn();
  render(<SearchField label="문서 검색" value="" onChange={onChange} />);

  const input = screen.getByRole('searchbox', { name: '문서 검색' });
  expect(input).toHaveAttribute('placeholder', '문서 검색');

  fireEvent.change(input, { target: { value: 'OAuth' } });
  expect(onChange).toHaveBeenCalledWith('OAuth');
});
