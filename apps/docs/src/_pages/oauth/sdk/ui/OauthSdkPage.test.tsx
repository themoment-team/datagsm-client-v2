import { render, screen, within } from '@testing-library/react';
import { expect, it, vi } from 'vitest';

import { OauthSdkPage } from './OauthSdkPage';

vi.mock('next/navigation', () => ({ usePathname: () => '/oauth/sdk' }));
// Vitest는 .mdx를 컴파일하지 못해 본문을 바꿔 둔다. 본문 모양은 mdx-components.tsx가 정한다.
vi.mock('./OauthSdkContent.mdx', () => ({ default: () => <p>본문</p> }));

it('OAuth SDK 제목과 본문, OAuth 아래 이동 경로를 그린다', () => {
  render(<OauthSdkPage />);

  expect(screen.getByRole('heading', { level: 1, name: 'OAuth SDK' })).toBeInTheDocument();
  expect(screen.getByText('본문')).toBeInTheDocument();
  const breadcrumb = screen.getByRole('navigation', { name: '현재 위치' });
  expect(
    within(breadcrumb)
      .getAllByRole('listitem')
      .map((item) => item.textContent),
  ).toEqual(['문서', 'OAuth', 'SDK']);
});

it('관련 문서 칸에 문서 목록 순서대로 SDK 문서와 버저닝 컨벤션 문서 링크를 그린다', () => {
  render(<OauthSdkPage />);

  const aside = screen.getByRole('region', { name: '관련 문서' });
  expect(
    within(aside)
      .getAllByRole('link')
      .map((link) => [link.textContent, link.getAttribute('href')]),
  ).toEqual([
    ['React SDK', '/oauth/sdk/react'],
    ['Java / Kotlin SDK', '/oauth/sdk/java'],
    ['Go SDK', '/oauth/sdk/go'],
    ['SDK 버저닝 컨벤션', '/oauth/sdk/versioning'],
  ]);
});
