import { render, screen, within } from '@testing-library/react';
import { expect, it, vi } from 'vitest';

import { EventSdkGoPage } from './EventSdkGoPage';

vi.mock('next/navigation', () => ({ usePathname: () => '/event/sdk/go' }));
// Vitest는 .mdx를 컴파일하지 못해 본문을 바꿔 둔다. 본문 모양은 mdx-components.tsx가 정한다.
vi.mock('./EventSdkGoContent.mdx', () => ({ default: () => <p>본문</p> }));

it('이벤트 Go SDK 제목과 본문, 이벤트 아래 이동 경로를 그린다', () => {
  render(<EventSdkGoPage />);

  expect(screen.getByRole('heading', { level: 1, name: '이벤트 Go SDK' })).toBeInTheDocument();
  expect(screen.getByText('본문')).toBeInTheDocument();
  const breadcrumb = screen.getByRole('navigation', { name: '현재 위치' });
  expect(
    within(breadcrumb)
      .getAllByRole('listitem')
      .map((item) => item.textContent),
  ).toEqual(['문서', '이벤트', 'Go SDK']);
});

it('예시 칸에 설치, HTTP 수신, 변경 데이터 읽기 코드 블록을 그린다', () => {
  render(<EventSdkGoPage />);

  const aside = screen.getByRole('region', { name: '예시' });
  const blocks = within(aside).getAllByRole('figure');
  expect(blocks).toHaveLength(3);
  expect(blocks[0]).toHaveAccessibleName('설치');
  expect(blocks[1]).toHaveAccessibleName('HTTP 수신 · webhook.go');
  expect(blocks[2]).toHaveAccessibleName('변경 데이터 읽기');
  expect(blocks[1]?.querySelector('code')?.textContent).toContain('event.Parse(body');
});
