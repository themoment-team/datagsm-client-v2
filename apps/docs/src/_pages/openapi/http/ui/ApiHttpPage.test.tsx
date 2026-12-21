import { render, screen, within } from '@testing-library/react';
import { expect, it, vi } from 'vitest';

import { ApiHttpPage } from './ApiHttpPage';

vi.mock('next/navigation', () => ({ usePathname: () => '/api/http' }));

it('HTTP API 개요 제목과 본문을 그린다', () => {
  render(<ApiHttpPage />);

  expect(screen.getByRole('heading', { level: 1, name: 'HTTP API 개요' })).toBeInTheDocument();
  expect(screen.getByText('본문')).toBeInTheDocument();
});

it('예시 칸에 공통 응답, 401·404·429 오류 응답 코드 블록을 차례로 그린다', () => {
  render(<ApiHttpPage />);

  const aside = screen.getByRole('region', { name: '예시' });
  const blocks = within(aside).getAllByRole('figure');
  expect(blocks).toHaveLength(4);
  expect(blocks[0]).toHaveAccessibleName('공통 응답 구조');
  expect(blocks[1]).toHaveAccessibleName('오류 응답 · 401');
  expect(blocks[2]).toHaveAccessibleName('오류 응답 · 404');
  expect(blocks[3]).toHaveAccessibleName('오류 응답 · 429');
  expect(blocks[0]?.querySelector('code')?.textContent).toContain('"status": "200 OK"');
  expect(blocks[0]?.querySelector('code')?.textContent).toContain('"data": { }');
  expect(blocks[1]?.querySelector('code')?.textContent).toContain('"status": "401 UNAUTHORIZED"');
  expect(blocks[2]?.querySelector('code')?.textContent).toContain('"status": "404 NOT_FOUND"');
  expect(blocks[2]?.querySelector('code')?.textContent).toContain(
    '"message": "동아리를 찾을 수 없습니다."',
  );
  expect(blocks[3]?.querySelector('code')?.textContent).toContain('Retry-After: 42');
});
