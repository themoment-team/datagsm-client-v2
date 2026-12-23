import { render, screen, within } from '@testing-library/react';
import { expect, it, vi } from 'vitest';

import { DocsPage } from './DocsPage';

vi.mock('next/navigation', () => ({ usePathname: () => '/oauth/pkce' }));

const layoutOf = (container: HTMLElement) => container.firstElementChild as HTMLElement;

it('예시가 있으면 본문 768 · 예시 560 칸으로 코드 블록을 그린다', () => {
  const { container } = render(
    <DocsPage
      path="/oauth/pkce"
      aside={{ type: 'examples', examples: [{ title: 'cURL', code: 'curl https://x' }] }}
    />,
  );

  expect(layoutOf(container).className).toContain('minmax(0,768fr)');
  expect(screen.getByRole('heading', { level: 1, name: 'PKCE 가이드' })).toBeInTheDocument();
  expect(screen.getByRole('main', { name: 'PKCE 가이드' })).toBeInTheDocument();
  const aside = screen.getByRole('region', { name: '예시' });
  expect(within(aside).getByRole('figure', { name: 'cURL' })).toBeInTheDocument();
});

it('링크 목록이면 본문 1088 · 링크 240 칸으로 앱 안 링크와 외부 링크를 그린다', () => {
  const { container } = render(
    <DocsPage
      path="/"
      aside={{
        type: 'links',
        title: '관련 문서',
        links: [
          { label: 'PKCE 가이드', href: '/oauth/pkce' },
          { label: 'GitHub', href: 'https://github.com/themoment-team' },
        ],
      }}
    />,
  );

  expect(layoutOf(container).className).toContain('minmax(0,1088fr)');
  const aside = screen.getByRole('region', { name: '관련 문서' });
  expect(within(aside).getByRole('link', { name: 'PKCE 가이드' })).toHaveAttribute(
    'href',
    '/oauth/pkce',
  );
  expect(within(aside).getByRole('link', { name: 'GitHub' })).toHaveAttribute(
    'href',
    'https://github.com/themoment-team',
  );
});

it('이동 경로를 문서 목록에서 찾아 지금 페이지까지 그린다', () => {
  render(<DocsPage path="/oauth/pkce" aside={{ type: 'links', title: '관련 문서', links: [] }} />);

  const breadcrumb = screen.getByRole('navigation', { name: '현재 위치' });
  expect(
    within(breadcrumb)
      .getAllByRole('listitem')
      .map((item) => item.textContent),
  ).toEqual(['문서', 'OAuth', 'PKCE 가이드']);
  expect(within(breadcrumb).getByText('PKCE 가이드')).toHaveAttribute('aria-current', 'page');
});

it('내려받기 링크는 앱 안 경로여도 download를 단 일반 링크로 그린다', () => {
  render(
    <DocsPage
      path="/"
      aside={{
        type: 'links',
        title: '관련 문서',
        links: [
          { label: '로고 내려받기', href: '/images/logo.zip', download: true },
          { label: 'PKCE 가이드', href: '/oauth/pkce' },
        ],
      }}
    />,
  );

  const aside = screen.getByRole('region', { name: '관련 문서' });
  const download = within(aside).getByRole('link', { name: '로고 내려받기' });
  expect(download).toHaveAttribute('href', '/images/logo.zip');
  expect(download).toHaveAttribute('download');
  expect(within(aside).getByRole('link', { name: 'PKCE 가이드' })).not.toHaveAttribute('download');
});

it('본문 끝에 문서 목록 순서의 이전·다음 문서 링크를 화면 제목으로 그린다', () => {
  render(<DocsPage path="/oauth/pkce" aside={{ type: 'links', title: '관련 문서', links: [] }} />);

  const pager = screen.getByRole('navigation', { name: '이전·다음 문서' });
  expect(within(pager).getByRole('link', { name: '이전 OIDC 가이드' })).toHaveAttribute(
    'href',
    '/oauth/oidc',
  );
  expect(within(pager).getByRole('link', { name: '다음 서드파티 권한 범위' })).toHaveAttribute(
    'href',
    '/oauth/thirdparty-scope',
  );
});

it('첫 문서는 다음 링크만, 마지막 문서는 이전 링크만 그린다', () => {
  const { unmount } = render(
    <DocsPage path="/" aside={{ type: 'links', title: '관련 문서', links: [] }} />,
  );
  const first = screen.getByRole('navigation', { name: '이전·다음 문서' });
  expect(
    within(first)
      .getAllByRole('link')
      .map((link) => link.getAttribute('aria-label')),
  ).toEqual(['다음 API 키 발급']);
  // 다음 칸은 이전 칸이 없어도 오른쪽(두 번째 칸)에 둔다.
  expect(within(first).getByRole('link')).toHaveClass('col-start-2');
  unmount();

  render(
    <DocsPage
      path="/project/ai-harness"
      aside={{ type: 'links', title: '관련 문서', links: [] }}
    />,
  );
  const last = screen.getByRole('navigation', { name: '이전·다음 문서' });
  expect(
    within(last)
      .getAllByRole('link')
      .map((link) => link.getAttribute('aria-label')),
  ).toEqual(['이전 프로젝트 등록']);
});
