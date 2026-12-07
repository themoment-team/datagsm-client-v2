import { render, screen, within } from '@testing-library/react';
import { expect, it, vi } from 'vitest';

import { EventOverviewPage } from './EventOverviewPage';

vi.mock('next/navigation', () => ({ usePathname: () => '/event' }));
// Vitest는 .mdx를 컴파일하지 못해 본문을 바꿔 둔다. 본문 모양은 mdx-components.tsx가 정한다.
vi.mock('./EventOverviewContent.mdx', () => ({ default: () => <p>본문</p> }));

it('이벤트 개요 제목과 본문, 이벤트 아래 이동 경로를 그린다', () => {
  render(<EventOverviewPage />);

  expect(screen.getByRole('heading', { level: 1, name: '이벤트 개요' })).toBeInTheDocument();
  expect(screen.getByText('본문')).toBeInTheDocument();
  const breadcrumb = screen.getByRole('navigation', { name: '현재 위치' });
  expect(
    within(breadcrumb)
      .getAllByRole('listitem')
      .map((item) => item.textContent),
  ).toEqual(['문서', '이벤트', '개요']);
});

it('다음 단계 칸에 페이로드 명세, 서명 검증 가이드, Go SDK 링크를 그린다', () => {
  render(<EventOverviewPage />);

  const aside = screen.getByRole('region', { name: '다음 단계' });
  expect(
    within(aside)
      .getAllByRole('link')
      .map((link) => [link.textContent, link.getAttribute('href')]),
  ).toEqual([
    ['이벤트 페이로드 명세', '/event/payloads'],
    ['서명 검증 가이드', '/event/signature'],
    ['Go SDK', '/event/sdk/go'],
  ]);
});
