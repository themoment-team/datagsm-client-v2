import { render, screen, within } from '@testing-library/react';
import { beforeEach, expect, it, vi } from 'vitest';

import type { SidebarItem } from '../model/sidebarItem';
import { AppSidebar } from './AppSidebar';

const pathname = vi.hoisted(() => ({ value: '/' }));

vi.mock('next/navigation', () => ({ usePathname: () => pathname.value }));

const ITEMS: SidebarItem[] = [
  { label: 'API 키', path: '/api-keys', icon: <svg aria-hidden="true" /> },
  { label: '이벤트', path: '/events' },
  { label: '문서', path: '/docs' },
];

const FOOTER_ITEMS: SidebarItem[] = [{ label: '내 정보', path: '/me' }];

const renderSidebar = () => render(<AppSidebar items={ITEMS} footerItems={FOOTER_ITEMS} />);

beforeEach(() => {
  pathname.value = '/';
});

it('모든 메뉴를 앱 안 경로로 연결한다', () => {
  renderSidebar();

  const nav = screen.getByRole('navigation', { name: '주 메뉴' });

  expect(within(nav).getByRole('link', { name: 'API 키' })).toHaveAttribute('href', '/api-keys');
  expect(within(nav).getByRole('link', { name: '문서' })).toHaveAttribute('href', '/docs');
  expect(
    within(screen.getByRole('navigation', { name: '계정 메뉴' })).getByRole('link', {
      name: '내 정보',
    }),
  ).toHaveAttribute('href', '/me');
});

it('지금 경로와 그 하위 경로의 메뉴를 선택된 상태로 표시한다', () => {
  pathname.value = '/api-keys/123';
  renderSidebar();

  expect(screen.getByRole('link', { name: 'API 키' })).toHaveAttribute('aria-current', 'page');
  expect(screen.getByRole('link', { name: '이벤트' })).not.toHaveAttribute('aria-current');
});

it('이름만 이어지는 경로에서는 메뉴를 선택하지 않는다', () => {
  pathname.value = '/docs-old';
  renderSidebar();

  expect(screen.getByRole('link', { name: '문서' })).not.toHaveAttribute('aria-current');
});

it('메뉴 아이콘은 스크린 리더에서 숨기고 글자가 메뉴 이름이 된다', () => {
  renderSidebar();

  const link = screen.getByRole('link', { name: 'API 키' });

  expect(link.querySelector('svg')).toHaveAttribute('aria-hidden', 'true');
});

it('로고는 지금 앱의 홈으로 연결한다', () => {
  pathname.value = '/api-keys';
  renderSidebar();

  expect(screen.getByRole('link', { name: 'DATA GSM' })).toHaveAttribute('href', '/');
});

it('badge를 넘기면 로고 옆에 표시하고, 넘기지 않으면 표시하지 않는다', () => {
  const { rerender } = render(<AppSidebar items={[]} footerItems={[]} badge="관리자" />);

  expect(screen.getByText('관리자')).toBeInTheDocument();

  rerender(<AppSidebar items={[]} footerItems={[]} />);

  expect(screen.queryByText('관리자')).not.toBeInTheDocument();
});

it('idpLogoutUrl을 넘기면 계정 메뉴에 로그아웃 버튼을 둔다', () => {
  const { rerender } = render(
    <AppSidebar
      items={[]}
      footerItems={FOOTER_ITEMS}
      idpLogoutUrl="https://oauth.example/v1/oauth/logout"
    />,
  );

  const accountNav = screen.getByRole('navigation', { name: '계정 메뉴' });

  expect(within(accountNav).getByRole('button', { name: '로그아웃' })).toBeInTheDocument();
  expect(within(accountNav).queryByRole('link', { name: '로그아웃' })).not.toBeInTheDocument();

  rerender(<AppSidebar items={[]} footerItems={FOOTER_ITEMS} />);

  expect(screen.queryByRole('button', { name: '로그아웃' })).not.toBeInTheDocument();
});
