import { render, screen, within } from '@testing-library/react';
import { expect, it, vi } from 'vitest';

import { ApiHttpPage } from './ApiHttpPage';

vi.mock('next/navigation', () => ({ usePathname: () => '/api/http' }));
// Vitest는 .mdx를 컴파일하지 못해 본문을 바꿔 둔다. 본문 모양은 mdx-components.tsx가 정한다.
vi.mock('./ApiHttpContent.mdx', () => ({ default: () => <p>본문</p> }));

it('HTTP API 개요 제목과 본문을 그린다', () => {
  render(<ApiHttpPage />);

  expect(screen.getByRole('heading', { level: 1, name: 'HTTP API 개요' })).toBeInTheDocument();
  expect(screen.getByText('본문')).toBeInTheDocument();
});

it('예시 칸에 공통 응답과 401 오류 응답 코드 블록을 차례로 그린다', () => {
  render(<ApiHttpPage />);

  const aside = screen.getByRole('region', { name: '예시' });
  const blocks = within(aside).getAllByRole('figure');
  expect(blocks).toHaveLength(2);
  expect(blocks[0]).toHaveAccessibleName('공통 응답 구조');
  expect(blocks[1]).toHaveAccessibleName('오류 응답 · 401');
  expect(blocks[0]?.querySelector('code')?.textContent).toContain('"data": { }');
  expect(blocks[1]?.querySelector('code')?.textContent).toContain('"status": "UNAUTHORIZED"');
});
