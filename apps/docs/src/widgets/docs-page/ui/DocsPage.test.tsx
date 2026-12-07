import { render, screen, within } from '@testing-library/react';
import { expect, it, vi } from 'vitest';

import { DocsPage } from './DocsPage';

vi.mock('next/navigation', () => ({ usePathname: () => '/oauth/pkce' }));

const layoutOf = (container: HTMLElement) => container.firstElementChild as HTMLElement;

it('예시가 있으면 본문 768 · 예시 560 칸으로 코드 블록을 그린다', () => {
  const { container } = render(
    <DocsPage
      title="PKCE 가이드"
      aside={{ type: 'examples', examples: [{ title: 'cURL', code: 'curl https://x' }] }}
    >
      <p>본문</p>
    </DocsPage>,
  );

  expect(layoutOf(container).className).toContain('minmax(0,768fr)');
  expect(screen.getByRole('heading', { level: 1, name: 'PKCE 가이드' })).toBeInTheDocument();
  const aside = screen.getByRole('region', { name: '예시' });
  expect(within(aside).getByRole('figure', { name: 'cURL' })).toBeInTheDocument();
});

it('링크 목록이면 본문 1088 · 링크 240 칸으로 앱 안 링크와 외부 링크를 그린다', () => {
  const { container } = render(
    <DocsPage
      title="개요"
      aside={{
        type: 'links',
        title: '관련 문서',
        links: [
          { label: 'PKCE 가이드', href: '/oauth/pkce' },
          { label: 'GitHub', href: 'https://github.com/themoment-team' },
        ],
      }}
    >
      <p>본문</p>
    </DocsPage>,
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
  render(
    <DocsPage title="PKCE 가이드" aside={{ type: 'links', title: '관련 문서', links: [] }}>
      <p>본문</p>
    </DocsPage>,
  );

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
      title="개요"
      aside={{
        type: 'links',
        title: '관련 문서',
        links: [
          { label: '로고 내려받기', href: '/images/logo.zip', download: true },
          { label: 'PKCE 가이드', href: '/oauth/pkce' },
        ],
      }}
    >
      <p>본문</p>
    </DocsPage>,
  );

  const aside = screen.getByRole('region', { name: '관련 문서' });
  const download = within(aside).getByRole('link', { name: '로고 내려받기' });
  expect(download).toHaveAttribute('href', '/images/logo.zip');
  expect(download).toHaveAttribute('download');
  expect(within(aside).getByRole('link', { name: 'PKCE 가이드' })).not.toHaveAttribute('download');
});
