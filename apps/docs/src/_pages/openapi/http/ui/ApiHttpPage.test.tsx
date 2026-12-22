import { render, screen, within } from '@testing-library/react';
import { expect, it, vi } from 'vitest';

import { ApiHttpPage } from './ApiHttpPage';

vi.mock('next/navigation', () => ({ usePathname: () => '/api/http' }));

it('HTTP API 개요 제목과 본문을 그린다', () => {
  render(<ApiHttpPage />);

  expect(screen.getByRole('heading', { level: 1, name: 'HTTP API 개요' })).toBeInTheDocument();
  expect(screen.getByText('본문')).toBeInTheDocument();
});

it('예시 칸에 요청, 공통 응답, 401·404·429 오류 응답 코드 블록을 차례로 그린다', () => {
  render(<ApiHttpPage />);

  const aside = screen.getByRole('region', { name: '예시' });
  const blocks = within(aside).getAllByRole('figure');
  const titles = [
    '요청 · cURL',
    '공통 응답 구조',
    '오류 응답 · 401',
    '오류 응답 · 404',
    '오류 응답 · 429',
  ];
  expect(blocks).toHaveLength(titles.length);
  titles.forEach((title, index) => expect(blocks[index]).toHaveAccessibleName(title));

  const codeOf = (index: number) => blocks[index]?.querySelector('code')?.textContent;
  expect(codeOf(0)).toContain('/v1/students?grade=1&classNum=1');
  expect(codeOf(0)).toContain('-H "X-API-KEY: <API 키>"');
  expect(codeOf(1)).toContain('"status": "200 OK"');
  expect(codeOf(1)).toContain('"data": { }');
  expect(codeOf(2)).toContain('"status": "401 UNAUTHORIZED"');
  expect(codeOf(3)).toContain('"status": "404 NOT_FOUND"');
  expect(codeOf(3)).toContain('"message": "동아리를 찾을 수 없습니다."');
  expect(codeOf(4)).toContain('Retry-After: 42');
});
