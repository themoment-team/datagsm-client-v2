import { render, screen, within } from '@testing-library/react';
import { expect, it, vi } from 'vitest';

import { OauthSdkVersioningPage } from './OauthSdkVersioningPage';

vi.mock('next/navigation', () => ({ usePathname: () => '/oauth/sdk/versioning' }));
// Vitest는 .mdx를 컴파일하지 못해 본문을 바꿔 둔다. 본문 모양은 mdx-components.tsx가 정한다.
vi.mock('./OauthSdkVersioningContent.mdx', () => ({ default: () => <p>본문</p> }));

it('OAuth SDK 버저닝 컨벤션 제목과 본문, OAuth > SDK 아래 이동 경로를 그린다', () => {
  render(<OauthSdkVersioningPage />);

  expect(
    screen.getByRole('heading', { level: 1, name: 'OAuth SDK 버저닝 컨벤션' }),
  ).toBeInTheDocument();
  expect(screen.getByText('본문')).toBeInTheDocument();
  const breadcrumb = screen.getByRole('navigation', { name: '현재 위치' });
  expect(
    within(breadcrumb)
      .getAllByRole('listitem')
      .map((item) => item.textContent),
  ).toEqual(['문서', 'OAuth', 'SDK', 'SDK 버저닝 컨벤션']);
});

it('관련 문서 칸에 SDK 개요와 마이그레이션 절이 있는 문서 링크를 그린다', () => {
  render(<OauthSdkVersioningPage />);

  const aside = screen.getByRole('region', { name: '관련 문서' });
  expect(
    within(aside)
      .getAllByRole('link')
      .map((link) => [link.textContent, link.getAttribute('href')]),
  ).toEqual([
    ['OAuth SDK', '/oauth/sdk'],
    ['React SDK', '/oauth/sdk/react'],
    ['Java / Kotlin SDK', '/oauth/sdk/java'],
    ['변경 사항 및 마이그레이션', '/migration'],
  ]);
});
